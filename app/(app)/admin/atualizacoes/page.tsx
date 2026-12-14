import { requireAdmin } from '@/lib/auth'
import { Form, Submit } from '@/components/Form'
import { Empty } from '@/components/ui'
import { publishUpdate } from '@/lib/actions'
import { fmtDateTime } from '@/lib/time'
export default async function Updates() {
  const { supabase } = await requireAdmin()
  const [{ data: clients }, { data: list }] = await Promise.all([supabase.from('clients').select('id, company').order('company'), supabase.from('updates').select('*, clients(company)').order('created_at', { ascending: false }).limit(50)])
  return (<><div className="head"><h1>Atualizações</h1></div>
    <div className="panel" style={{ marginBottom: 14 }}><h2>Publicar atualização</h2><Form action={publishUpdate}><div className="fg"><label>Cliente<select name="client_id" required>{(clients ?? []).map((c) => <option key={c.id} value={c.id}>{c.company}</option>)}</select></label>
      <label>Visibilidade<select name="visibility"><option value="client">Visível para o cliente</option><option value="admin">Somente administrador (nota interna)</option></select></label>
      <label className="wide">Título<input name="title" required placeholder="Ex.: Análise da campanha concluída" /></label><label className="wide">Mensagem<textarea name="body" rows={4} required /></label>
      <label className="chk"><input type="checkbox" name="notify" defaultChecked /> Notificar o cliente (só vale para atualizações visíveis a ele)</label></div><Submit>Publicar</Submit></Form></div>
    <div className="panel">{(list ?? []).map((u: any) => (<div key={u.id} className="note"><div className="nt"><b>{u.title}</b><span>{u.body}</span><small>{u.clients?.company} · {fmtDateTime(u.created_at)} · <span className={'pill ' + (u.visibility === 'admin' ? 'warn' : '')}>{u.visibility === 'admin' ? 'Somente administrador' : 'Visível ao cliente'}</span></small></div></div>))}
      {!list?.length && <Empty>Nenhuma atualização publicada.</Empty>}</div></>)
}
