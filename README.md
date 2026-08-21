# ORTALYQ Ломбард — сайт + онлайн-аукцион

Next.js 16 (App Router) + TypeScript + Tailwind CSS + Supabase (Postgres,
Realtime, Storage). Два независимых раздела в одном проекте:

- `/` — существующий маркетинговый сайт ломбарда (адреса, лицензия, контакты).
- `/auction` — публичный онлайн-аукцион для клиентов (каталог лотов, ставки,
  личный кабинет, форма "Предложить лот").
- `/admin` — защищённая логином админ-панель (CRUD лотов, модерация заявок,
  статистика ставок).

## Стек

- Next.js App Router, Server Actions, Server Components.
- Supabase Postgres + Row Level Security + Realtime (`postgres_changes`) +
  Storage (бакет `lot-images`).
- Без Supabase Auth: клиентская сторона идентифицируется по имени + телефону
  (без пароля/SMS), админка — по собственной таблице `admins` с cookie-сессией.

## Быстрый старт

```bash
npm install
cp .env.example .env.local   # заполнить значениями из Supabase
npm run dev
```

## Переменные окружения (`.env.local`)

| Переменная | Откуда взять |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API (anon/publishable key) |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API (**service_role**, секретный, только сервер) |
| `ADMIN_SESSION_SECRET` | `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` |
| `NEXT_PUBLIC_LOMBARD_WHATSAPP` | Номер WhatsApp ломбарда для кнопки "Написать в WhatsApp" |

Уже создан Supabase-проект `ortalyq-lombard-auction` (см. `supabase/migrations/0001_init_auction.sql`
для полной схемы). `NEXT_PUBLIC_SUPABASE_URL`/`NEXT_PUBLIC_SUPABASE_ANON_KEY`
уже прописаны в `.env.local` этой сессии — **`SUPABASE_SERVICE_ROLE_KEY` нужно
добавить вручную** (взять в дашборде Supabase), иначе не заработает админка
и модерация.

## Схема БД

`supabase/migrations/0001_init_auction.sql` создаёт:

- **branches** — филиалы (имя, адрес, телефон, whatsapp).
- **admins** — логин + хэш пароля (scrypt, см. `lib/auth/password.ts`). RLS
  включён, политик нет — таблица доступна только через service-role клиент.
- **lots** — лоты аукциона: `starting_price`, `current_price`, `end_time`
  (фиксированная дата, никогда не продлевается), `status`
  (`draft`/`pending`/`active`/`finished`), `submitted_by` (`admin`/`client`),
  `winner_phone`/`winner_name`.
- **lot_requests** — заявки клиентов на модерацию.
- **bids** — история ставок.

### Ставки и определение победителя (важно)

Прямые INSERT в `bids` заблокированы политиками RLS — единственный способ
сделать ставку — RPC `place_bid(lot_id, name, phone, amount)`. Функция
`SECURITY DEFINER` в одной транзакции блокирует строку лота (`SELECT ... FOR
UPDATE`), проверяет `status = 'active'`, `end_time > now()` и
`amount > current_price`, затем пишет ставку и поднимает `current_price`.
Блокировка строки гарантирует корректную сериализацию одновременных ставок
без гонок (проверено на проекте: 20+ конкурентных попыток, только валидные
повышающие ставки проходят).

`end_time` **никогда не меняется** — автопродления нет. Когда время истекает,
любой визит страницы лота (или каталога) вызывает RPC
`finalize_lot_if_expired(lot_id)`: если `status = 'active'` и `end_time <=
now()`, лот переводится в `finished`, а победителем становится ставка с
максимальной суммой на тот момент (`winner_phone`/`winner_name`). Функция
идемпотентна — конкурентные вызовы безопасны.

### Realtime

`lots` и `bids` добавлены в публикацию `supabase_realtime`. Клиентские
компоненты (`components/auction/LotsGrid.tsx`,
`components/auction/LotDetailClient.tsx`) подписываются на
`postgres_changes` и обновляют цену/таймер/историю ставок без перезагрузки
страницы.

## Первый администратор

Уже создан один админ-аккаунт (`login: admin`) — пароль был показан один раз
в чате при настройке и нигде не сохранён в репозитории. Добавить нового
администратора можно через SQL (значение `password_hash` — вывод
`hashPassword()` из `lib/auth/password.ts`):

```sql
insert into admins (login, password_hash) values ('new_login', 'scrypt:...');
```

## Хранилище фото

Бакет Supabase Storage `lot-images` публичный на чтение, публичный на запись
(insert) — используется и формой "Предложить лот", и админ-формой лота.

## Деплой (Vercel)

`vercel.json` уже настроен (`framework: nextjs`, `next build --webpack`).
Шаги:

1. Импортировать репозиторий в Vercel.
2. Прописать переменные окружения из `.env.example` в Vercel → Settings →
   Environment Variables (для Production и Preview).
3. Настроить поддомен (например `auction.ortalyq.kz`) в Vercel → Settings →
   Domains и добавить CNAME у регистратора.

## Полезные команды

- `npm run dev` — локальная разработка
- `npm run build` — production-сборка (Next.js webpack)
- `npm run lint` — ESLint
