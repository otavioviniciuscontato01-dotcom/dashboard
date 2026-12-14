-- Libera a visualização do investimento (gasto) para o próprio cliente na view my_traffic
create or replace view my_traffic with (security_invoker=false) as
  select date, sum(clicks)::int as clicks, sum(impressions)::int as impressions, sum(spend)::numeric(12,2) as spend
  from campaign_metrics where client_id=my_client_id() group by date;
grant select on my_traffic to authenticated;
