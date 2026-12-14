-- Migração 2: atualizações, notificações, push, lembretes e rotina das 21:00. Rode DEPOIS de schema.sql.
alter table profiles add column active boolean not null default true;
alter table activities add column status text not null default 'done' check (status in ('planned','in_progress','done')),
  add column visible_to_client boolean not null default false;
create policy client_select on activities for select using (visible_to_client and client_id=my_client_id());

create table updates(
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references clients(id) on delete cascade,
  author_id uuid not null references profiles(id),
  title text not null, body text not null,
  visibility text not null default 'client' check (visibility in ('admin','client')),
  created_at timestamptz not null default now());
alter table updates enable row level security;
create policy admin_all on updates for all using (is_admin()) with check (is_admin());
create policy client_select on updates for select using (visibility='client' and client_id=my_client_id());

create table notifications(
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  audience text not null check (audience in ('admin','client')),
  client_id uuid references clients(id) on delete cascade,
  title text not null, body text not null, url text not null default '/', category text not null default 'geral',
  read_at timestamptz, created_at timestamptz not null default now());
create index on notifications(user_id, created_at desc);
alter table notifications enable row level security;
create policy own_select on notifications for select using (user_id=auth.uid());
-- sem policy de insert/update: só o servidor (service role) cria; leitura é marcada pelas funções abaixo.
create function mark_notification_read(nid uuid) returns void language sql security definer set search_path=public as
$$ update notifications set read_at=now() where id=nid and user_id=auth.uid() and read_at is null $$;
create function mark_all_notifications_read() returns void language sql security definer set search_path=public as
$$ update notifications set read_at=now() where user_id=auth.uid() and read_at is null $$;

create table push_subscriptions(
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  endpoint text not null unique, p256dh text not null, auth text not null, user_agent text,
  created_at timestamptz not null default now());
alter table push_subscriptions enable row level security;
create policy own_select on push_subscriptions for select using (user_id=auth.uid());
create policy own_delete on push_subscriptions for delete using (user_id=auth.uid());

create table reminders(
  id uuid primary key default gen_random_uuid(),
  title text not null, message text not null, send_time time not null,
  client_id uuid references clients(id) on delete cascade,
  active boolean not null default true, last_sent_on date, created_at timestamptz not null default now());
alter table reminders enable row level security;
create policy admin_all on reminders for all using (is_admin()) with check (is_admin());

create table job_runs(
  id uuid primary key default gen_random_uuid(), job text not null, run_date date not null,
  started_at timestamptz not null default now(), finished_at timestamptz,
  status text not null default 'running' check (status in ('running','ok','error')), details jsonb,
  unique(job, run_date));
alter table job_runs enable row level security;
create policy admin_select on job_runs for select using (is_admin());

create function last_daily_update() returns timestamptz language sql stable security definer set search_path=public as
$$ select max(finished_at) from job_runs where job='daily_consolidation' and status='ok' $$;
grant execute on function last_daily_update() to authenticated;

-- Cliente vê só cliques e impressões da própria conta (nunca investimento)
create view my_traffic with (security_invoker=false) as
  select date, sum(clicks)::int as clicks, sum(impressions)::int as impressions
  from campaign_metrics where client_id=my_client_id() group by date;
grant select on my_traffic to authenticated;
