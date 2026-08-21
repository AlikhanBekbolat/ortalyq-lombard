-- ORTALYQ Lombard auction schema
-- Tables: branches, admins, lots, lot_requests, bids
-- No Supabase Auth is used; admins are authenticated via a custom server-side
-- session cookie checked against the `admins` table with a service-role client.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
do $$ begin
  create type lot_status as enum ('draft', 'pending', 'active', 'finished');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type lot_submitted_by as enum ('admin', 'client');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type lot_request_status as enum ('pending', 'approved', 'rejected');
exception when duplicate_object then null;
end $$;

-- ---------------------------------------------------------------------------
-- branches
-- ---------------------------------------------------------------------------
create table if not exists branches (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  address text not null,
  phone text not null,
  whatsapp text not null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- admins (never exposed to anon; only read/written via service-role client)
-- ---------------------------------------------------------------------------
create table if not exists admins (
  id uuid primary key default gen_random_uuid(),
  login text not null unique,
  password_hash text not null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- lots
-- ---------------------------------------------------------------------------
create table if not exists lots (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  images text[] not null default '{}',
  starting_price numeric(12, 2) not null check (starting_price >= 0),
  current_price numeric(12, 2) not null check (current_price >= 0),
  end_time timestamptz not null,
  status lot_status not null default 'draft',
  branch_id uuid references branches (id) on delete set null,
  submitted_by lot_submitted_by not null default 'admin',
  winner_phone text,
  winner_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists lots_status_end_time_idx on lots (status, end_time);

-- ---------------------------------------------------------------------------
-- lot_requests (client submissions awaiting moderation)
-- ---------------------------------------------------------------------------
create table if not exists lot_requests (
  id uuid primary key default gen_random_uuid(),
  client_name text not null,
  client_phone text not null,
  title text not null,
  description text not null default '',
  images text[] not null default '{}',
  status lot_request_status not null default 'pending',
  created_at timestamptz not null default now()
);

create index if not exists lot_requests_status_idx on lot_requests (status, created_at desc);

-- ---------------------------------------------------------------------------
-- bids
-- ---------------------------------------------------------------------------
create table if not exists bids (
  id uuid primary key default gen_random_uuid(),
  lot_id uuid not null references lots (id) on delete cascade,
  user_name text not null,
  user_phone text not null,
  amount numeric(12, 2) not null check (amount > 0),
  created_at timestamptz not null default now()
);

create index if not exists bids_lot_id_idx on bids (lot_id, amount desc, created_at asc);
create index if not exists bids_user_phone_idx on bids (user_phone);

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table branches enable row level security;
alter table admins enable row level security;
alter table lots enable row level security;
alter table lot_requests enable row level security;
alter table bids enable row level security;

-- branches: public read (used to show pickup point / contact info)
drop policy if exists "branches_public_read" on branches;
create policy "branches_public_read" on branches
  for select using (true);

-- admins: no anon access at all (service role bypasses RLS)

-- lots: public can read lots that are visible in the catalog (active/finished).
-- draft/pending stay invisible until an admin publishes them.
drop policy if exists "lots_public_read" on lots;
create policy "lots_public_read" on lots
  for select using (status in ('active', 'finished'));

-- lot_requests: anyone can submit a request; nobody (besides service role,
-- which bypasses RLS) can read/update/delete them directly.
drop policy if exists "lot_requests_public_insert" on lot_requests;
create policy "lot_requests_public_insert" on lot_requests
  for insert with check (true);

-- bids: public can read bids that belong to a publicly visible lot.
-- Direct inserts are blocked; all writes must go through place_bid() below,
-- which enforces the auction business rules atomically.
drop policy if exists "bids_public_read" on bids;
create policy "bids_public_read" on bids
  for select using (
    exists (
      select 1 from lots l
      where l.id = bids.lot_id
        and l.status in ('active', 'finished')
    )
  );

-- ---------------------------------------------------------------------------
-- RPC: place_bid
-- Atomically validates and records a bid, avoiding races between concurrent
-- bidders. Runs as SECURITY DEFINER so it can write to `bids`/`lots` despite
-- RLS blocking direct anon writes.
-- ---------------------------------------------------------------------------
create or replace function place_bid(
  p_lot_id uuid,
  p_user_name text,
  p_user_phone text,
  p_amount numeric
) returns lots
language plpgsql
security definer
set search_path = public
as $$
declare
  v_lot lots;
begin
  if p_user_name is null or length(trim(p_user_name)) = 0 then
    raise exception 'NAME_REQUIRED';
  end if;

  if p_user_phone is null or length(trim(p_user_phone)) = 0 then
    raise exception 'PHONE_REQUIRED';
  end if;

  if p_amount is null or p_amount <= 0 then
    raise exception 'INVALID_AMOUNT';
  end if;

  -- Lock the lot row so concurrent bids serialize instead of racing.
  select * into v_lot from lots where id = p_lot_id for update;

  if not found then
    raise exception 'LOT_NOT_FOUND';
  end if;

  if v_lot.status <> 'active' then
    raise exception 'LOT_NOT_ACTIVE';
  end if;

  if v_lot.end_time <= now() then
    raise exception 'AUCTION_ENDED';
  end if;

  if p_amount <= v_lot.current_price then
    raise exception 'BID_TOO_LOW';
  end if;

  insert into bids (lot_id, user_name, user_phone, amount)
  values (p_lot_id, trim(p_user_name), trim(p_user_phone), p_amount);

  update lots
    set current_price = p_amount,
        updated_at = now()
    where id = p_lot_id
    returning * into v_lot;

  return v_lot;
end;
$$;

-- ---------------------------------------------------------------------------
-- RPC: finalize_lot_if_expired
-- Lazily closes an auction once its end_time has passed: sets status to
-- 'finished' and records the winner as whoever held the highest bid at that
-- moment. No auto-extension - end_time is never touched by bids.
-- ---------------------------------------------------------------------------
create or replace function finalize_lot_if_expired(p_lot_id uuid)
returns lots
language plpgsql
security definer
set search_path = public
as $$
declare
  v_lot lots;
  v_winner bids;
begin
  select * into v_lot from lots where id = p_lot_id for update;

  if not found then
    raise exception 'LOT_NOT_FOUND';
  end if;

  if v_lot.status = 'active' and v_lot.end_time <= now() then
    select * into v_winner
      from bids
      where lot_id = p_lot_id
      order by amount desc, created_at asc
      limit 1;

    update lots
      set status = 'finished',
          winner_phone = v_winner.user_phone,
          winner_name = v_winner.user_name,
          updated_at = now()
      where id = p_lot_id
      returning * into v_lot;
  end if;

  return v_lot;
end;
$$;

grant execute on function place_bid(uuid, text, text, numeric) to anon, authenticated;
grant execute on function finalize_lot_if_expired(uuid) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Realtime: broadcast row changes for live bidding/catalog updates
-- ---------------------------------------------------------------------------
alter publication supabase_realtime add table lots;
alter publication supabase_realtime add table bids;

-- ---------------------------------------------------------------------------
-- Storage: public bucket for lot photos (admin uploads + client submissions)
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('lot-images', 'lot-images', true)
on conflict (id) do nothing;

drop policy if exists "lot_images_public_read" on storage.objects;
create policy "lot_images_public_read" on storage.objects
  for select using (bucket_id = 'lot-images');

drop policy if exists "lot_images_public_upload" on storage.objects;
create policy "lot_images_public_upload" on storage.objects
  for insert with check (bucket_id = 'lot-images');
