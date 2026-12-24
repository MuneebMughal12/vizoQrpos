begin;

create table if not exists public.demos (
  key text primary key,
  slug text unique not null,
  config jsonb not null,
  until timestamptz,
  hidden int[] not null default '{}',
  calls int[] not null default '{}',
  seq int not null default 1040,
  created_at timestamptz not null default now()
);

create table if not exists public.demo_orders (
  id text primary key,
  demo_key text not null references public.demos(key) on delete cascade,
  number int not null,
  table_no int not null,
  items jsonb not null,
  total int not null,
  stage int not null default 0,
  paid text not null default '',
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists demo_orders_demo on public.demo_orders (demo_key, number);

alter table public.demos enable row level security;
alter table public.demo_orders enable row level security;
revoke all on public.demos, public.demo_orders from anon, authenticated;

commit;

select 'Vizo demo ready' as status;
