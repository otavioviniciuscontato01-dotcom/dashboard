import { requireAdmin } from '@/lib/auth'
import { Filters, Empty, Chart } from '@/components/ui'
import { fromDate, period, sum, brl, num, pct, groupResults, fmtDate, seriesByDay } from '@/lib/metrics'
export default async function Results({ searchParams }: { searchParams: { c?: string; p?: string; g?: string } }) {
  const { supabase } = await requireAdmin(); const p = period(searchParams.p), c = searchParams.c, g = searchParams.g || 'day', from = fromDate(p)
  const [{ data: clients }, { data: r }] = await Promise.all([supabase.from('clients').select('id, company').order('company'),
    (c ? supabase.from('daily_results').select('*').eq('client_id', c) : supabase.from('daily_results').select('*')).gte('date', from)])
  const R = r ?? [], rows = groupResults(R, g), rev = seriesByDay(R, p === 1 ? 7 : p, 'revenue')
  return (<><div className="head"><h1>Resultados</h1></div><Filters clients={clients ?? []} c={c} p={p} g={g} />
    <div className="panel dark" style={{ marginBottom: 14 }}><h2>Faturamento informado</h2><Chart has={R.length>0} labels={rev.labels} series={[{ name: 'Faturamento (R$)', color: '#2563eb', values: rev.values }]} /></div>
    <div className="panel scroll"><table className="tbl"><thead><tr><th>{g === 'month' ? 'Mês' : g === 'week' ? 'Semana de' : 'Dia'}</th><th className="n">Contatos</th><th className="n">Interessados</th><th className="n">Orçamentos</th><th className="n">Vendas</th><th className="n">Faturamento</th><th className="n">Conversão</th></tr></thead><tbody>
      {rows.map((x) => <tr key={x.k}><td>{g === 'month' ? x.k.slice(5) + '/' + x.k.slice(0, 4) : fmtDate(x.k)}</td><td className="n">{num(x.contacts)}</td><td className="n">{num(x.interested)}</td><td className="n">{num(x.quotes_sent)}</td><td className="n">{num(x.sales)}</td><td className="n">{brl(x.revenue)}</td><td className="n">{x.contacts ? pct((x.sales / x.contacts) * 100) : 'Sem dados'}</td></tr>)}</tbody></table>
      {!rows.length && <Empty>Nenhum resultado informado neste período.</Empty>}</div></>)
}
