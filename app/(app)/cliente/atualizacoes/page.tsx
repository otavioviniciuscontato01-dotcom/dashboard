import { requireClient } from '@/lib/auth'
import { Empty } from '@/components/ui'
import { fmtDateTime } from '@/lib/time'
export default async function ClientUpdates() {
  const { supabase } = await requireClient()
  const [{ data: ups }, { data: acts }] = await Promise.all([supabase.from('updates').select('id, title, body, created_at').order('created_at', { ascending: false }).limit(50), supabase.from('activities').select('id, category, description, occurred_at, status').order('occurred_at', { ascending: false }).limit(50)])
  const items = [...(ups ?? []).map((u) => ({ id: u.id, at: u.created_at, title: u.title, body: u.body, tag: 'Atualização' })), ...(acts ?? []).map((a) => ({ id: a.id, at: a.occurred_at, title: a.category, body: a.description, tag: 'Realizado' }))].sort((a, b) => b.at.localeCompare(a.at))
  return (<><div className="head"><h1>Atualizações</h1></div><div className="panel">{items.map((i) => (<div className="note" key={i.id}><div className="nt"><b>{i.title}</b><span>{i.body}</span><small>{fmtDateTime(i.at)} · <span className="pill">{i.tag}</span></small></div></div>))}
    {!items.length && <Empty>Nenhuma atualização publicada para sua empresa ainda.</Empty>}</div></>)
}
