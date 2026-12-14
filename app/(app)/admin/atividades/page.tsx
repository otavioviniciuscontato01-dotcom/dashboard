import { requireAdmin } from '@/lib/auth'
import { Form, Submit } from '@/components/Form'
import { Filters, Empty } from '@/components/ui'
import { addActivity } from '@/lib/actions'
import { period, today } from '@/lib/metrics'
const CATS = ['Palavras-chave', 'Palavras-chave negativas', 'Orçamento', 'Anúncios', 'Grupos de anúncios', 'Análise de resultados', 'Otimização', 'Site do cliente', 'Outros']
export default async function Activities({ searchParams }: { searchParams: { c?: string; p?: string } }) {
  const { supabase } = await requireAdmin(); const p = period(searchParams.p === undefined ? '7' : searchParams.p), c = searchParams.c
  const d = new Date(today() + 'T00:00:00-03:00'); d.setDate(d.getDate() - (p - 1))
  let q = supabase.from('activities').select('*, clients(company), profiles(full_name)').gte('occurred_at', d.toISOString()).order('occurred_at', { ascending: false }); if (c) q = q.eq('client_id', c)
  const [{ data: clients }, { data: acts }] = await Promise.all([supabase.from('clients').select('id, company').order('company'), q])
  const byDay = new Map<string, any[]>(); (acts ?? []).forEach((a: any) => { const k = new Date(a.occurred_at).toLocaleDateString('pt-BR', { timeZone: 'America/Recife' }); byDay.set(k, [...(byDay.get(k) || []), a]) })
  const now = new Date().toLocaleString('sv-SE', { timeZone: 'America/Recife' }).slice(0, 16).replace(' ', 'T')
  return (<><div className="head"><h1>Atividades do dia</h1></div>
    <div className="panel" style={{ marginBottom: 14 }}><h2>Registrar atividade</h2><Form action={addActivity}><div className="fg"><label>Cliente<select name="client_id" required>{(clients ?? []).map((x) => <option key={x.id} value={x.id}>{x.company}</option>)}</select></label>
      <label>Categoria<select name="category">{CATS.map((x) => <option key={x}>{x}</option>)}</select></label><label>Data e horário<input type="datetime-local" name="occurred_at" defaultValue={now} /></label>
      <label>Status<select name="status"><option value="done">Concluída</option><option value="in_progress">Em andamento</option><option value="planned">Planejada</option></select></label>
      <label className="wide">Descrição<textarea name="description" rows={2} required placeholder="Ex.: Adicionei palavras-chave negativas na campanha de instalação" /></label><label className="chk"><input type="checkbox" name="visible_to_client" /> Visível para o cliente</label><label className="chk"><input type="checkbox" name="notify" /> Notificar o cliente</label></div><Submit>Registrar atividade</Submit></Form></div>
    <Filters clients={clients ?? []} c={c} p={p} />
    {[...byDay.entries()].map(([day, list]) => { const cats = [...new Set(list.map((a) => a.category))]
      return (<div className="panel" style={{ marginBottom: 14 }} key={day}><h2>{day} <span className="pill">{list.length} alterações: {cats.join(', ')}</span></h2>
        {list.map((a: any) => <p key={a.id} style={{ margin: '0 0 8px' }}><b>{new Date(a.occurred_at).toLocaleTimeString('pt-BR', { timeZone: 'America/Recife', hour: '2-digit', minute: '2-digit' })}</b> · {a.clients?.company} · <span className="pill">{a.category}</span> {a.description} <span className="pill">{({ done: 'Concluída', in_progress: 'Em andamento', planned: 'Planejada' } as any)[a.status]}</span> {a.visible_to_client && <span className="pill">Visível ao cliente</span>} <small className="empty">({a.profiles?.full_name})</small></p>)}</div>) })}
    {!acts?.length && <Empty>Nenhuma atividade neste período.</Empty>}</>)
}
