-- Auction trading schedule: specific calendar dates on which live trading
-- happens. Publicly readable (shown on /auction), writable only via the
-- service-role client (admin panel).

create table if not exists auction_schedule (
  id uuid primary key default gen_random_uuid(),
  trade_date date not null unique,
  created_at timestamptz not null default now()
);

alter table auction_schedule enable row level security;

create policy "auction_schedule_public_read" on auction_schedule
  for select
  using (true);

-- No insert/update/delete policies: only the service-role client (admin
-- server actions) can modify the schedule, same pattern as `admins`.
