import { notFound } from 'next/navigation'
import { requireAdmin } from '@/lib/auth'
import { Form, Submit } from '@/components/Form'
import { ClientFields } from '@/components/ClientFields'
import { Stat, Chart, Filters, Empty } from '@/components/ui'
import { updateClientAction, setClientActive, addClientUser } from '@/lib/actions'
import { fromDate, period, sum, brl, num, pct, seriesByDay, fmtDate } from '@/lib/metrics'
export default async function ClientPage({ params, searchParams }: { params: { id: string }; searchParams: { p?: string } }) {
  const { supabase } = await requireAdmin(); const p = period(searchParams.p), from = fromDate(p)
  const { data: c } = await supabase.from('clients').select('*').eq('id', params.id).maybeSingle(); if (!c) notFound()
  const [{ data: r }, { data: m }, { data: acts }, { data: camps }] = await Promise.all([
    supabase.from('daily_results').select('*').eq('client_id', c.id).gte('date', from).order('date', { ascending: false }),
    supabase.from('campaign_metrics').select('*').eq('client_id', c.id).gte('date', from),
    supabase.from('activities').select('*, profiles(full_name)').eq('client_id', c.id).order('occurred_at', { ascending: false }).limit(15),
    supabase.from('campaigns').select('id,name,status').eq('client_id', c.id)])
  const R = r ?? [], M = m ?? [], contacts = sum(R, 'contacts'), ch = seriesByDay(R, p === 1 ? 7 : p, 'contacts'), sl = seriesByDay(R, p === 1 ? 7 : p, 'sales')
  return (<><div className="head"><h1>{c.company}</h1><form action={setClientActive}><input type="hidden" name="id" value={c.id} /><input type="hidden" name="active" value={String(c.contract_status !== 'active')} /><button className="btn">{c.contract_status === 'active' ? 'Desativar cliente' : 'Reativar cliente'}</button></form></div><Filters p={p} />
    <div className="grid g4" style={{ marginBottom: 14 }}><Stat label="Investimento" value={M.length ? brl(sum(M, 'spend')) : 'Sem dados'} /><Stat label="Leads" value={M.length ? num(sum(M, 'leads')) : 'Sem dados'} />
      <Stat tone="violet" label="Contatos" value={R.length?num(contacts):null} /><Stat label="Orçamentos enviados" value={R.length?num(sum(R, 'quotes_sent')):null} /><Stat tone="lime" label="Vendas" value={R.length?num(sum(R, 'sales')):null} />
      <Stat label="Faturamento" value={R.length?brl(sum(R, 'revenue')):null} /><Stat label="Conversão" value={contacts ? pct((sum(R, 'sales') / contacts) * 100) : 'Sem dados'} /></div>
    <div className="panel dark"><Chart has={R.length>0} labels={ch.labels} series={[{ name: 'Contatos', color: '#2563eb', values: ch.values }, { name: 'Vendas', color: '#94a3b8', values: sl.values, dash: true }]} /></div>
    <div className="grid g2e" style={{ marginTop: 14 }}>
      <div className="panel"><h2>Atividades recentes</h2>{acts?.length ? acts.map((a: any) => <p key={a.id} style={{ margin: '0 0 10px' }}><span className="pill">{a.category}</span> {a.description}<br /><small className="empty">{new Date(a.occurred_at).toLocaleString('pt-BR', { timeZone: 'America/Recife' })} · {a.profiles?.full_name}</small></p>) : <Empty>Nenhuma atividade registrada para este cliente.</Empty>}</div>
      <div className="panel"><h2>Resultados informados</h2><div className="scroll"><table className="tbl"><thead><tr><th>Data</th><th className="n">Contatos</th><th className="n">Vendas</th><th className="n">Valor</th></tr></thead><tbody>
        {R.slice(0, 12).map((x) => <tr key={x.id}><td>{fmtDate(x.date)}</td><td className="n">{x.contacts}</td><td className="n">{x.sales}</td><td className="n">{brl(x.revenue)}</td></tr>)}</tbody></table></div>{!R.length && <Empty>O cliente ainda não registrou resultados neste período.</Empty>}
        <h2 style={{ marginTop: 16 }}>Campanhas</h2>{camps?.length ? camps.map((x) => <p key={x.id} style={{ margin: '0 0 4px' }}>{x.name} <span className="pill">{x.status}</span></p>) : <Empty>Sem campanhas cadastradas.</Empty>}</div></div>
    <div className="panel" style={{ marginTop: 14 }}><h2>Dados do cliente</h2><Form action={updateClientAction}><input type="hidden" name="id" value={c.id} /><ClientFields c={c} /><Submit>Salvar alterações</Submit></Form></div>
    <div className="panel" style={{ marginTop: 14 }}><h2>Adicionar outro usuário a este cliente</h2><Form action={addClientUser}><input type="hidden" name="client_id" value={c.id} /><div className="fg"><label>Nome<input name="name" /></label><label>E-mail (login)<input name="email" type="email" required /></label><label>Senha provisória (mín. 8)<input name="password" minLength={8} required /></label></div><Submit>Adicionar usuário</Submit></Form></div></>)
}
