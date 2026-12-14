-- Tráfego Desk: esquema + segurança por linha (RLS). Rode no SQL Editor do Supabase.
create type user_role as enum ('admin','client');

create table clients(
  id uuid primary key default gen_random_uuid(),
  company text not null, contact_name text, email text, phone text, segment text, website text,
  start_date date, contract_status text not null default 'active' check (contract_status in ('active','paused','ended')),
  monthly_budget numeric(12,2) not null default 0, notes text, created_at timestamptz not null default now());

create table profiles(
  id uuid primary key references auth.users(id) on delete cascade,
  role user_role not null default 'client',
  client_id uuid references clients(id) on delete cascade,
  full_name text, created_at timestamptz not null default now(),
  check ((role='admin' and client_id is null) or (role='client' and client_id is not null)));

create table campaigns(
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references clients(id) on delete cascade,
  name text not null, platform text not null default 'google_ads',
  status text not null default 'active' check (status in ('active','paused','ended')),
  external_id text, -- id da campanha no Google Ads (preenchido pela integração futura)
  created_at timestamptz not null default now());

create table campaign_metrics(
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references campaigns(id) on delete cascade,
  client_id uuid not null references clients(id) on delete cascade,
  date date not null, spend numeric(12,2) not null default 0, impressions int not null default 0,
  clicks int not null default 0, conversions int not null default 0, leads int not null default 0,
  source text not null default 'manual' check (source in ('manual','google_ads_api')),
  unique(campaign_id,date));

create table activities(
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references clients(id) on delete cascade,
  performed_by uuid not null references profiles(id),
  occurred_at timestamptz not null default now(), category text not null, description text not null);

create table daily_results(
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references clients(id) on delete cascade,
  date date not null, contacts int not null default 0 check (contacts>=0), interested int not null default 0 check (interested>=0),
  quotes_sent int not null default 0 check (quotes_sent>=0), sales int not null default 0 check (sales>=0),
  revenue numeric(12,2) not null default 0 check (revenue>=0), notes text,
  created_by uuid references profiles(id), created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique(client_id,date));

create index on campaign_metrics(client_id,date); create index on daily_results(client_id,date); create index on activities(client_id,occurred_at);

-- Funções auxiliares (security definer evita recursão de RLS)
create function is_admin() returns boolean language sql stable security definer set search_path=public as
$$ select exists(select 1 from profiles where id=auth.uid() and role='admin') $$;
create function my_client_id() returns uuid language sql stable security definer set search_path=public as
$$ select client_id from profiles where id=auth.uid() $$;

alter table clients enable row level security; alter table profiles enable row level security;
alter table campaigns enable row level security; alter table campaign_metrics enable row level security;
alter table activities enable row level security; alter table daily_results enable row level security;

-- Admin: acesso total
create policy admin_all on clients for all using (is_admin()) with check (is_admin());
create policy admin_all on profiles for all using (is_admin()) with check (is_admin());
create policy admin_all on campaigns for all using (is_admin()) with check (is_admin());
create policy admin_all on campaign_metrics for all using (is_admin()) with check (is_admin());
create policy admin_all on activities for all using (is_admin()) with check (is_admin());
create policy admin_all on daily_results for all using (is_admin()) with check (is_admin());

-- Cliente: só o próprio perfil e só os próprios resultados. Nada de campanhas, atividades ou outros clientes.
create policy own_profile on profiles for select using (id=auth.uid());
create policy client_select on daily_results for select using (client_id=my_client_id());
create policy client_insert on daily_results for insert with check (client_id=my_client_id() and created_by=auth.uid());
create policy client_update on daily_results for update using (client_id=my_client_id()) with check (client_id=my_client_id());
-- (cliente não tem policy de DELETE: não pode apagar registros)

-- Cliente enxerga apenas o nome da própria empresa (sem orçamento nem notas internas)
create view my_company with (security_invoker=false) as select id, company from clients where id=my_client_id();
grant select on my_company to authenticated;

-- Primeiro administrador: crie o usuário em Authentication > Users e rode:
-- insert into profiles(id,role,full_name) values ('UUID-DO-USUARIO','admin','Seu nome');
