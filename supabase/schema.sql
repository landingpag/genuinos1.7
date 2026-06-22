create extension if not exists pgcrypto;

create table if not exists public.clientes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  nombre text not null,
  whatsapp text not null,
  visitas_lealtad integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.citas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  cliente_id uuid references public.clientes(id) on delete set null,
  servicio_id text,
  barbero_id text,
  fecha date not null,
  hora time not null,
  notas text,
  estado text not null default 'pendiente',
  enviada_pos boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.ventas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  cita_id uuid references public.citas(id) on delete set null,
  cliente_id uuid references public.clientes(id) on delete set null,
  servicio_id text,
  producto_id text,
  barbero_id text,
  metodo_pago text not null default 'Efectivo',
  cantidad integer not null default 1,
  total numeric(10, 2) not null default 0,
  costo_total numeric(10, 2) not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.productos (
  id text primary key default gen_random_uuid()::text,
  user_id uuid not null references auth.users(id) on delete cascade,
  nombre text not null,
  precio numeric(10, 2) not null default 0,
  costo numeric(10, 2) not null default 0,
  stock integer not null default 0,
  stock_minimo integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.ventas
  add column if not exists costo_total numeric(10, 2) not null default 0;

create table if not exists public.barberos (
  id text primary key default gen_random_uuid()::text,
  user_id uuid not null references auth.users(id) on delete cascade,
  nombre text not null,
  foto_url text,
  service_ids text[] not null default '{}',
  work_days integer[] not null default '{1,2,3,4,5,6}',
  start_time time not null default '10:00',
  end_time time not null default '20:00',
  breaks jsonb not null default '[]'::jsonb,
  commission_type text not null default 'percentage' check (commission_type in ('percentage', 'fixed')),
  commission_rate numeric(5, 2) not null default 0,
  commission_fixed_amount numeric(10, 2) not null default 0,
  salary_period text not null default 'weekly' check (salary_period in ('weekly', 'monthly')),
  base_salary numeric(10, 2) not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.barberos
  add column if not exists salary_period text not null default 'weekly';

alter table public.barberos
  drop constraint if exists barberos_salary_period_check;

alter table public.barberos
  add constraint barberos_salary_period_check check (salary_period in ('weekly', 'monthly'));

create index if not exists clientes_user_id_idx on public.clientes(user_id);
create index if not exists citas_user_id_idx on public.citas(user_id);
create index if not exists ventas_user_id_idx on public.ventas(user_id);
create index if not exists barberos_user_id_idx on public.barberos(user_id);
create index if not exists productos_user_id_idx on public.productos(user_id);

alter table public.clientes enable row level security;
alter table public.citas enable row level security;
alter table public.ventas enable row level security;
alter table public.barberos enable row level security;
alter table public.productos enable row level security;

drop policy if exists "clientes own rows" on public.clientes;
drop policy if exists "citas own rows" on public.citas;
drop policy if exists "ventas own rows" on public.ventas;
drop policy if exists "barberos own rows" on public.barberos;
drop policy if exists "productos own rows" on public.productos;

create policy "clientes own rows" on public.clientes
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "citas own rows" on public.citas
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "ventas own rows" on public.ventas
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "barberos own rows" on public.barberos
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "productos own rows" on public.productos
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

grant usage on schema public to authenticated;
grant select, insert, update, delete on public.barberos to authenticated;
grant select, insert, update, delete on public.productos to authenticated;
