import { requireClient } from '@/lib/auth'
import { serviceClient } from '@/lib/supabase/admin'
import { Stat, Chart, Filters } from '@/components/ui'
import { fromDate, period, sum, brl, num, seriesByDay } from '@/lib/metrics'

export const dynamic = 'force-dynamic'

export default async function Mine({ searchParams }: { searchParams: { p?: string } }) {
  const { supabase, profile } = await requireClient(); const p = period(searchParams.p || '30'), from = fromDate(p)
  const [{ data: r }, { data: tr }] = await Promise.all([
    supabase.from('daily_results').select('*').gte('date', from),
    serviceClient().from('campaign_metrics').select('date, clicks, impressions, spend').eq('client_id', profile.client_id).gte('date', from),
  ])
  const R = r ?? [], T = tr ?? [], n = p === 1 ? 7 : p, c = seriesByDay(R, n, 'contacts'), q = seriesByDay(R, n, 'quotes_sent'), v = seriesByDay(R, n, 'revenue'), sp = seriesByDay(T, n, 'spend')
  const spend = sum(T, 'spend'), rev = sum(R, 'revenue')
  return (<><div className="head"><h1>Meus resultados</h1></div><Filters p={p} />
    <div className="today" style={{ marginBottom: 14 }}><Stat label="Gasto em anúncios" value={T.length ? brl(spend) : null} /><Stat label="Contatos" value={R.length?num(sum(R, 'contacts')):null} /><Stat label="Orçamentos enviados" value={R.length?num(sum(R, 'quotes_sent')):null} /><Stat label="Vendas" value={R.length?num(sum(R, 'sales')):null} /><Stat tone="dark" label="Faturamento" value={R.length?brl(rev):null} /><Stat tone="lime" label="Lucro" value={(R.length || T.length) ? brl(rev - spend) : null} hint="faturamento − gasto" /></div>
    <div className="grid g2e"><div className="panel dark"><h2>Atendimento</h2><Chart has={R.length>0} labels={c.labels} series={[{ name: 'Contatos', color: '#2563eb', values: c.values }, { name: 'Orçamentos', color: '#94a3b8', values: q.values, dash: true }]} /></div>
      <div className="panel dark"><h2>Faturamento e gasto</h2><Chart has={R.length > 0 || T.length > 0} labels={v.labels} series={[{ name: 'Faturamento (R$)', color: '#2563eb', values: v.values }, { name: 'Gasto (R$)', color: '#94a3b8', values: sp.values, dash: true }]} /></div></div></>)
}
