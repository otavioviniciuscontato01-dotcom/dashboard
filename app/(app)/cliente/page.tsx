import Link from 'next/link'
import { requireClient } from '@/lib/auth'
import { serviceClient } from '@/lib/supabase/admin'
import { Stat, Chart } from '@/components/ui'
import { today, fromDate, sum, brl, num, seriesByDay } from '@/lib/metrics'

export const dynamic = 'force-dynamic'

export default async function Panel() {
  const { supabase, profile } = await requireClient(); const from = fromDate(30)
  const admin = serviceClient()
  const [{ data: r }, { data: tr }, { data: allR }, { data: allTr }] = await Promise.all([
    supabase.from('daily_results').select('*').gte('date', from),
    admin.from('campaign_metrics').select('date, clicks, impressions, spend').eq('client_id', profile.client_id).gte('date', from),
    supabase.from('daily_results').select('revenue'),
    admin.from('campaign_metrics').select('spend').eq('client_id', profile.client_id),
  ])
  const R = r ?? [], T = tr ?? [], t = R.find((x) => x.date === today())
  const tt = T.filter((x) => x.date === today())
  const AR = allR ?? [], AT = allTr ?? []
  const totalSpend = sum(AT, 'spend'), totalRev = sum(AR, 'revenue'), hasTot = AR.length > 0 || AT.length > 0
  const ch = seriesByDay(R, 30, 'contacts'), sl = seriesByDay(R, 30, 'sales')
  const rv = seriesByDay(R, 30, 'revenue'), sp = seriesByDay(T, 30, 'spend')
  return (<><div className="head"><h1>Meu painel</h1><Link className="btn lime" href="/cliente/registrar">Registrar resultados de hoje</Link></div>
    <h2 style={{ marginBottom: 10 }}>Até agora</h2>
    <div className="today" style={{ marginBottom: 22 }}>
      <Stat label="Gasto em anúncios" value={AT.length ? brl(totalSpend) : null} />
      <Stat label="Faturamento" tone="dark" value={AR.length ? brl(totalRev) : null} />
      <Stat label="Lucro" tone="lime" value={hasTot ? brl(totalRev - totalSpend) : null} hint="faturamento − gasto" />
    </div>
    <h2 style={{ marginBottom: 10 }}>Hoje</h2>
    <div className="today" style={{ marginBottom: 8 }}><Stat label="Cliques" value={tt.length ? num(sum(tt, 'clicks')) : null} /><Stat label="Impressões" value={tt.length ? num(sum(tt, 'impressions')) : null} />
      <Stat label="Contatos recebidos" value={t ? num(t.contacts) : null} /><Stat label="Orçamentos enviados" value={t ? num(t.quotes_sent) : null} /><Stat label="Vendas realizadas" value={t ? num(t.sales) : null} /><Stat label="Faturamento" value={t ? brl(t.revenue) : null} /></div>
    {!t && <p className="empty" style={{ marginBottom: 22 }}>Você ainda não registrou os resultados de hoje. <Link href="/cliente/registrar" style={{ color: 'var(--blue)' }}>Registrar agora</Link></p>}
    <h2 style={{ margin: '22px 0 10px' }}>Últimos 30 dias</h2>
    <div className="today" style={{ marginBottom: 16 }}><Stat label="Gasto em anúncios" value={T.length ? brl(sum(T, 'spend')) : null} /><Stat label="Cliques" value={T.length ? num(sum(T, 'clicks')) : null} /><Stat label="Impressões" value={T.length ? num(sum(T, 'impressions')) : null} /><Stat label="Contatos" value={R.length ? num(sum(R, 'contacts')) : null} />
      <Stat label="Orçamentos enviados" value={R.length ? num(sum(R, 'quotes_sent')) : null} /><Stat label="Vendas" value={R.length ? num(sum(R, 'sales')) : null} /><Stat label="Faturamento" value={R.length ? brl(sum(R, 'revenue')) : null} /></div>
    <div className="grid g2e">
      <div className="panel"><h2>Faturamento e gasto em anúncios</h2><Chart has={R.length > 0 || T.length > 0} labels={rv.labels} series={[{ name: 'Faturamento (R$)', color: '#16a34a', values: rv.values }, { name: 'Gasto (R$)', color: '#2563eb', values: sp.values, dash: true }]} /></div>
      <div className="panel"><h2>Contatos e vendas</h2><Chart has={R.length > 0} labels={ch.labels} series={[{ name: 'Contatos', color: '#2563eb', values: ch.values }, { name: 'Vendas', color: '#94a3b8', values: sl.values, dash: true }]} /></div>
    </div></>)
}
