import { requireAdmin } from '@/lib/auth'
import { Stat, Chart, Filters, Empty } from '@/components/ui'
import { fromDate, period, sum, brl, num, pct, seriesByDay } from '@/lib/metrics'

export const dynamic = 'force-dynamic'

export default async function Overview({ searchParams }: { searchParams: { c?: string; p?: string } }) {
  const { supabase } = await requireAdmin(); const p = period(searchParams.p), c = searchParams.c, from = fromDate(p)
  const f = (q: any) => (c ? q.eq('client_id', c) : q)
  const [{ data: clients }, { data: m }, { data: r }] = await Promise.all([
    supabase.from('clients').select('id, company, contract_status').order('company'),
    f(supabase.from('campaign_metrics').select('*').gte('date', from)), f(supabase.from('daily_results').select('*').gte('date', from))])
  const M = m ?? [], R = r ?? [], hM = M.length > 0, hR = R.length > 0
  const spend = sum(M, 'spend'), leads = sum(M, 'leads'), contacts = sum(R, 'contacts'), sales = sum(R, 'sales'), rev = sum(R, 'revenue'), n = p === 1 ? 7 : p
  const ct = seriesByDay(R, n, 'contacts'), sl = seriesByDay(R, n, 'sales')
  const rv = seriesByDay(R, n, 'revenue'), sp = seriesByDay(M, n, 'spend')
  return (<><div className="head"><h1>Visão geral</h1></div><Filters clients={clients ?? []} c={c} p={p} />
    {!clients?.length && <div className="panel" style={{ marginBottom: 16 }}><Empty>Nenhum cliente cadastrado. Comece em Clientes.</Empty></div>}
    <h2 style={{ margin: '0 0 10px' }}>Campanhas</h2>
    <div className="grid g4" style={{ marginBottom: 22 }}><Stat label="Investimento em anúncios" value={hM ? brl(spend) : null} /><Stat label="Impressões" value={hM ? num(sum(M, 'impressions')) : null} /><Stat label="Cliques" value={hM ? num(sum(M, 'clicks')) : null} />
      <Stat label="Leads recebidos" value={hM ? num(leads) : null} /><Stat label="Custo por lead" value={hM && leads ? brl(spend / leads) : null} /></div>
    <h2 style={{ margin: '0 0 10px' }}>Resultados informados pelos clientes</h2>
    <div className="grid g4" style={{ marginBottom: 22 }}><Stat label="Contatos registrados" value={hR ? num(contacts) : null} /><Stat label="Orçamentos enviados" value={hR ? num(sum(R, 'quotes_sent')) : null} /><Stat label="Vendas realizadas" value={hR ? num(sales) : null} />
      <Stat label="Faturamento informado" value={hR ? brl(rev) : null} /><Stat tone="lime" label="Lucro estimado" value={(hR || hM) ? brl(rev - spend) : null} hint="faturamento − investimento" /><Stat label="Taxa de conversão" value={contacts ? pct((sales / contacts) * 100) : null} hint="vendas ÷ contatos" /></div>
    <div className="grid g4" style={{ marginBottom: 22 }}><Stat label="Total de clientes" value={num(clients?.length ?? 0)} /><Stat label="Clientes ativos" value={num(clients?.filter((x) => x.contract_status === 'active').length ?? 0)} /></div>
    <div className="grid g2e">
      <div className="panel"><h2>Faturamento e investimento por dia</h2><Chart has={hR || hM} labels={rv.labels} series={[{ name: 'Faturamento (R$)', color: '#16a34a', values: rv.values }, { name: 'Investimento (R$)', color: '#2563eb', values: sp.values, dash: true }]} /></div>
      <div className="panel"><h2>Contatos e vendas por dia</h2><Chart has={hR} labels={ct.labels} series={[{ name: 'Contatos', color: '#2563eb', values: ct.values }, { name: 'Vendas', color: '#94a3b8', values: sl.values, dash: true }]} /></div>
    </div></>)
}
