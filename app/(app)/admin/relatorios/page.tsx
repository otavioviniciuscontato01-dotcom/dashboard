import { requireAdmin } from '@/lib/auth'
import { Filters } from '@/components/ui'
import { fromDate, period, sum, brl, num, pct } from '@/lib/metrics'
export default async function Reports({ searchParams }: { searchParams: { c?: string; p?: string } }) {
  const { supabase } = await requireAdmin(); const p = period(searchParams.p), c = searchParams.c, from = fromDate(p), f = (q: any) => (c ? q.eq('client_id', c) : q)
  const [{ data: clients }, { data: r }, { data: m }] = await Promise.all([supabase.from('clients').select('id, company').order('company'), f(supabase.from('daily_results').select('*').gte('date', from)), f(supabase.from('campaign_metrics').select('*').gte('date', from))])
  const list = (clients ?? []).filter((x) => !c || x.id === c); const qs = `p=${p}${c ? '&c=' + c : ''}`
  return (<><div className="head"><h1>Relatórios</h1><div style={{ display: 'flex', gap: 8 }}><a className="btn lime" href={`/admin/relatorios/export?kind=results&${qs}`}>Exportar resultados (CSV)</a><a className="btn" href={`/admin/relatorios/export?kind=metrics&${qs}`}>Exportar campanhas (CSV)</a></div></div>
    <Filters clients={clients ?? []} c={c} p={p} />
    <div className="panel scroll"><table className="tbl"><thead><tr><th>Cliente</th><th className="n">Investimento</th><th className="n">Leads</th><th className="n">CPL</th><th className="n">Contatos</th><th className="n">Orçamentos</th><th className="n">Vendas</th><th className="n">Faturamento</th><th className="n">Conversão</th></tr></thead><tbody>
      {list.map((x) => { const a = (r ?? []).filter((y) => y.client_id === x.id), b = (m ?? []).filter((y) => y.client_id === x.id), ct = sum(a, 'contacts'), ld = sum(b, 'leads')
        return <tr key={x.id}><td><b>{x.company}</b></td><td className="n">{b.length ? brl(sum(b, 'spend')) : 'Sem dados'}</td><td className="n">{b.length ? num(ld) : 'Sem dados'}</td><td className="n">{ld ? brl(sum(b, 'spend') / ld) : 'Sem dados'}</td><td className="n">{num(ct)}</td><td className="n">{num(sum(a, 'quotes_sent'))}</td><td className="n">{num(sum(a, 'sales'))}</td><td className="n">{brl(sum(a, 'revenue'))}</td><td className="n">{ct ? pct((sum(a, 'sales') / ct) * 100) : 'Sem dados'}</td></tr> })}</tbody></table></div></>)
}
