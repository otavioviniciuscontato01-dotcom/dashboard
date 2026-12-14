-- Agendador no servidor: chama a rota /api/cron/tick a cada minuto (Supabase: pg_cron + pg_net).
-- Troque SEU-DOMINIO e SEU_CRON_SECRET (o mesmo valor de CRON_SECRET no deploy).
create extension if not exists pg_cron; create extension if not exists pg_net;
select cron.schedule('trafegodesk-tick', '* * * * *', $$
  select net.http_post(url := 'https://SEU-DOMINIO/api/cron/tick', headers := jsonb_build_object('Authorization','Bearer SEU_CRON_SECRET'))
$$);
-- Para remover: select cron.unschedule('trafegodesk-tick');
