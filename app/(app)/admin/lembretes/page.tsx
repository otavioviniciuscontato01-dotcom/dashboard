import { requireAdmin } from '@/lib/auth'
import { Form, Submit } from '@/components/Form'
import { Empty } from '@/components/ui'
import { saveReminder, toggleReminder, deleteReminder, seedReminders } from '@/lib/actions'
function Fields({ r, clients }: { r?: any; clients: any[] }) {
  return (<div className="fg">{r && <input type="hidden" name="id" value={r.id} />}
    <label>Horário<input type="time" name="send_time" required defaultValue={r?.send_time?.slice(0, 5)} /></label><label>Título<input name="title" required defaultValue={r?.title} /></label>
    <label>Cliente (opcional)<select name="client_id" defaultValue={r?.client_id || ''}><option value="">Nenhum (abre a visão geral)</option>{clients.map((c) => <option key={c.id} value={c.id}>{c.company}</option>)}</select></label>
    <label className="wide">Mensagem<input name="message" required defaultValue={r?.message} /></label>
    <label className="chk"><input type="checkbox" name="active" defaultChecked={r ? r.active : true} /> Ativo</label></div>)
}
export default async function Reminders() {
  const { supabase } = await requireAdmin()
  const [{ data: list }, { data: clients }] = await Promise.all([supabase.from('reminders').select('*').order('send_time'), supabase.from('clients').select('id, company').order('company')])
  return (<><div className="head"><h1>Lembretes</h1>{!list?.length && <form action={seedReminders}><button className="btn">Criar os 5 horários sugeridos</button></form>}</div>
    <p className="empty" style={{ marginBottom: 14 }}>Horários no fuso America/Recife. O servidor envia a notificação (e o push, se o celular estiver inscrito) uma vez por dia, no horário definido.</p>
    {(list ?? []).map((r) => (<div className="panel" key={r.id} style={{ marginBottom: 12 }}><Form action={saveReminder}><Fields r={r} clients={clients ?? []} /><Submit>Salvar</Submit></Form>
      <div style={{ display: 'flex', gap: 14, marginTop: 8 }}><form action={toggleReminder}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="active" value={String(r.active)} /><button className="link">{r.active ? 'Desativar' : 'Ativar'}</button></form>
        <form action={deleteReminder}><input type="hidden" name="id" value={r.id} /><button className="link danger">Excluir</button></form>{r.last_sent_on && <small className="empty">Último envio: {r.last_sent_on.split('-').reverse().join('/')}</small>}</div></div>))}
    {!list?.length && <div className="panel" style={{ marginBottom: 12 }}><Empty>Nenhum lembrete cadastrado.</Empty></div>}
    <div className="panel"><h2>Novo lembrete</h2><Form action={saveReminder}><Fields clients={clients ?? []} /><Submit>Criar lembrete</Submit></Form></div></>)
}
