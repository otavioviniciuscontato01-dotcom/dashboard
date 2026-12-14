import Link from 'next/link'
import { requireClient } from '@/lib/auth'
import { Filters, Empty } from '@/components/ui'
import { fromDate, period, brl, num, groupResults, fmtDate } from '@/lib/metrics'
export default async function History({ searchParams }: { searchParams: { p?: string; g?: string } }) {
  const { supabase } = await requireClient(); const p = period(searchParams.p || '90'), g = searchParams.g || 'day'
  const { data } = await supabase.from('daily_results').select('*').gte('date', fromDate(p)).order('date', { ascending: false }), rows = g === 'day' ? data ?? [] : groupResults(data ?? [], g)
  return (<><div className="head"><h1>Histórico</h1></div><Filters p={p} g={g} />
    <div className="panel scroll"><table className="tbl"><thead><tr><th>{g === 'month' ? 'Mês' : g === 'week' ? 'Semana de' : 'Data'}</th><th className="n">Contatos</th><th className="n">Interessados</th><th className="n">Orçamentos</th><th className="n">Vendas</th><th className="n">Valor</th>{g === 'day' && <th />}</tr></thead><tbody>
      {rows.map((x: any) => { const d = x.date || x.k; return <tr key={d}><td>{g === 'month' ? d.slice(5) + '/' + d.slice(0, 4) : fmtDate(d)}</td><td className="n">{num(x.contacts)}</td><td className="n">{num(x.interested)}</td><td className="n">{num(x.quotes_sent)}</td><td className="n">{num(x.sales)}</td><td className="n">{brl(x.revenue)}</td>{g === 'day' && <td><Link href={`/cliente/registrar?date=${d}`}>Corrigir</Link></td>}</tr> })}</tbody></table>
      {!rows.length && <Empty>Nenhum registro neste período.</Empty>}</div></>)
}
