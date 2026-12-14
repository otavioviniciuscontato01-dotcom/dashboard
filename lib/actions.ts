'use server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { serviceClient } from '@/lib/supabase/admin'
import { requireAdmin, requireClient } from '@/lib/auth'
import { today, fmtDate } from '@/lib/metrics'
import { getSession } from '@/lib/auth'
import { adminIds, clientUserIds, notifyUsers } from '@/lib/push'

type S = { ok?: string; error?: string }
const str = (fd: FormData, k: string) => String(fd.get(k) ?? '').trim()
const int = (fd: FormData, k: string) => Math.max(0, Math.floor(Number(String(fd.get(k) ?? '0').replace(',', '.')) || 0))
const money = (fd: FormData, k: string) => Math.max(0, Number(String(fd.get(k) ?? '0').replace(/\./g, '').replace(',', '.')) || 0)
const done = () => revalidatePath('/', 'layout')

export async function login(_: S, fd: FormData): Promise<S> {
  const { error } = await createClient().auth.signInWithPassword({ email: str(fd, 'email'), password: String(fd.get('password') ?? '') })
  if (error) return { error: 'E-mail ou senha incorretos.' }
  redirect('/')
}
export async function logout() { await createClient().auth.signOut(); redirect('/login') }

function clientFields(fd: FormData) {
  return { company: str(fd, 'company'), contact_name: str(fd, 'contact_name'), email: str(fd, 'email'), phone: str(fd, 'phone'),
    segment: str(fd, 'segment'), website: str(fd, 'website'), start_date: str(fd, 'start_date') || null,
    contract_status: str(fd, 'contract_status') || 'active', monthly_budget: money(fd, 'monthly_budget'), notes: str(fd, 'notes') }
}
export async function createClientAction(_: S, fd: FormData): Promise<S> {
  const { supabase } = await requireAdmin()
  const f = clientFields(fd); const password = String(fd.get('password') ?? '')
  if (!f.company) return { error: 'Informe o nome da empresa.' }
  if (!f.email) return { error: 'Informe o e-mail: ele será o login do cliente.' }
  if (password.length < 8) return { error: 'A senha provisória precisa ter ao menos 8 caracteres.' }
  const { data: c, error } = await supabase.from('clients').insert(f).select('id').single()
  if (error) return { error: 'Não foi possível salvar o cliente: ' + error.message }
  const svc = serviceClient()
  const { data: u, error: ue } = await svc.auth.admin.createUser({ email: f.email, password, email_confirm: true })
  if (ue || !u.user) { await supabase.from('clients').delete().eq('id', c.id); return { error: 'Não foi possível criar o login: ' + (ue?.message ?? 'erro desconhecido') } }
  const { error: pe } = await svc.from('profiles').insert({ id: u.user.id, role: 'client', client_id: c.id, full_name: f.contact_name || f.company })
  if (pe) { await svc.auth.admin.deleteUser(u.user.id); await supabase.from('clients').delete().eq('id', c.id); return { error: 'Falha ao criar o perfil: ' + pe.message } }
  done(); return { ok: 'Cliente criado. Envie o e-mail e a senha provisória para ele.' }
}
export async function updateClientAction(_: S, fd: FormData): Promise<S> {
  const { supabase } = await requireAdmin()
  const { error } = await supabase.from('clients').update(clientFields(fd)).eq('id', str(fd, 'id'))
  if (error) return { error: error.message }
  done(); return { ok: 'Dados do cliente salvos.' }
}
export async function addCampaign(_: S, fd: FormData): Promise<S> {
  const { supabase } = await requireAdmin()
  if (!str(fd, 'name') || !str(fd, 'client_id')) return { error: 'Escolha o cliente e dê um nome à campanha.' }
  const { error } = await supabase.from('campaigns').insert({ client_id: str(fd, 'client_id'), name: str(fd, 'name'), status: str(fd, 'status') || 'active' })
  if (error) return { error: error.message }
  done(); return { ok: 'Campanha criada.' }
}
export async function addMetric(_: S, fd: FormData): Promise<S> {
  const { supabase } = await requireAdmin()
  const { data: camp } = await supabase.from('campaigns').select('id, client_id').eq('id', str(fd, 'campaign_id')).single()
  if (!camp) return { error: 'Campanha não encontrada.' }
  const row = { campaign_id: camp.id, client_id: camp.client_id, date: str(fd, 'date') || today(), spend: money(fd, 'spend'),
    impressions: int(fd, 'impressions'), clicks: int(fd, 'clicks'), conversions: int(fd, 'conversions'), leads: int(fd, 'leads'), source: 'manual' }
  const { error } = await supabase.from('campaign_metrics').upsert(row, { onConflict: 'campaign_id,date' })
  if (error) return { error: error.message }
  try { await notifyUsers(await clientUserIds(camp.client_id), { title: 'Campanha atualizada', body: 'Novos dados da sua campanha foram adicionados no Tráfego Desk.', url: '/cliente', category: 'resultados', audience: 'client', clientId: camp.client_id }) } catch {}
  done(); return { ok: 'Métricas registradas (lançamento manual).' }
}
export async function addActivity(_: S, fd: FormData): Promise<S> {
  const { supabase, user } = await requireAdmin()
  const cid = str(fd, 'client_id'), visible = fd.get('visible_to_client') === 'on'
  if (!cid || !str(fd, 'description')) return { error: 'Escolha o cliente e descreva a atividade.' }
  const at = str(fd, 'occurred_at')
  const { error } = await supabase.from('activities').insert({ client_id: cid, performed_by: user.id, status: str(fd, 'status') || 'done', visible_to_client: visible,
    category: str(fd, 'category') || 'Outros', description: str(fd, 'description'), occurred_at: at ? new Date(at + ':00-03:00').toISOString() : new Date().toISOString() })
  if (error) return { error: error.message }
  if (visible && fd.get('notify') === 'on') { try { await notifyUsers(await clientUserIds(cid), { title: 'Nova atividade na sua conta', body: 'O administrador registrou novas atividades na sua conta.', url: '/cliente/atualizacoes', category: 'atividade', audience: 'client', clientId: cid }) } catch {} }
  done(); return { ok: 'Atividade registrada.' }
}
export async function saveResult(_: S, fd: FormData): Promise<S> {
  const { supabase, user, profile } = await requireClient()
  const date = str(fd, 'date') || today()
  if (date > today()) return { error: 'Não é possível registrar resultados de uma data futura.' }
  const row = { client_id: profile.client_id, date, contacts: int(fd, 'contacts'), interested: int(fd, 'interested'), quotes_sent: int(fd, 'quotes_sent'),
    sales: int(fd, 'sales'), revenue: money(fd, 'revenue'), notes: str(fd, 'notes') || null, updated_at: new Date().toISOString() }
  if (row.sales > 0 && row.revenue === 0) return { error: 'Você informou vendas. Informe também o valor total vendido.' }
  const { data: ex } = await supabase.from('daily_results').select('id').eq('client_id', profile.client_id).eq('date', date).maybeSingle()
  const { error } = ex ? await supabase.from('daily_results').update(row).eq('id', ex.id) : await supabase.from('daily_results').insert({ ...row, created_by: user.id })
  if (error) return { error: 'Não foi possível salvar. Tente novamente.' }
  try { const { data: co } = await supabase.from('my_company').select('company').maybeSingle(); await notifyUsers(await adminIds(), { title: 'Resultados registrados', body: `${co?.company ?? 'Um cliente'} atualizou os resultados de ${fmtDate(date)}.`, url: `/admin/clientes/${profile.client_id}`, category: 'resultados', audience: 'admin', clientId: profile.client_id }) } catch {}
  done(); return { ok: ex ? 'Registro atualizado.' : 'Resultados salvos. Obrigado!' }
}

export async function publishUpdate(_: S, fd: FormData): Promise<S> {
  const { supabase, user } = await requireAdmin()
  const cid = str(fd, 'client_id'), title = str(fd, 'title'), body = str(fd, 'body'), visibility = str(fd, 'visibility') === 'admin' ? 'admin' : 'client'
  if (!cid || !title || !body) return { error: 'Preencha cliente, título e mensagem.' }
  const { error } = await supabase.from('updates').insert({ client_id: cid, author_id: user.id, title, body, visibility })
  if (error) return { error: error.message }
  let extra = ''
  if (visibility === 'client' && fd.get('notify') === 'on') {
    try { const r = await notifyUsers(await clientUserIds(cid), { title: 'Nova atualização para sua empresa', body: title, url: '/cliente/atualizacoes', category: 'atualizacao', audience: 'client', clientId: cid }); extra = ` Cliente notificado (${r.pushed} push enviado(s)).` } catch { extra = ' Publicada, mas a notificação falhou.' }
  }
  done(); return { ok: (visibility === 'client' ? 'Atualização publicada para o cliente.' : 'Nota interna salva (o cliente não vê).') + extra }
}
export async function saveReminder(_: S, fd: FormData): Promise<S> {
  const { supabase } = await requireAdmin(); const id = str(fd, 'id')
  const row = { title: str(fd, 'title'), message: str(fd, 'message'), send_time: str(fd, 'send_time'), client_id: str(fd, 'client_id') || null, active: fd.get('active') === 'on' }
  if (!row.title || !row.message || !row.send_time) return { error: 'Preencha título, mensagem e horário.' }
  const { error } = id ? await supabase.from('reminders').update(row).eq('id', id) : await supabase.from('reminders').insert(row)
  if (error) return { error: error.message }
  done(); return { ok: id ? 'Lembrete atualizado.' : 'Lembrete criado.' }
}
export async function toggleReminder(fd: FormData) { const { supabase } = await requireAdmin(); await supabase.from('reminders').update({ active: fd.get('active') !== 'true' }).eq('id', str(fd, 'id')); done() }
export async function deleteReminder(fd: FormData) { const { supabase } = await requireAdmin(); await supabase.from('reminders').delete().eq('id', str(fd, 'id')); done() }
export async function seedReminders() {
  const { supabase } = await requireAdmin()
  const r = [['09:00', 'Conferir resultados', 'Hora de conferir os resultados das campanhas.'], ['12:00', 'Atualizar clientes', 'Lembrete para atualizar os clientes.'], ['15:00', 'Revisar leads', 'Hora de revisar os leads recebidos.'], ['18:00', 'Desempenho das campanhas', 'Confira o desempenho das campanhas.'], ['21:00', 'Atualização diária', 'Atualização diária dos resultados.']]
  await supabase.from('reminders').insert(r.map(([send_time, title, message]) => ({ send_time, title, message }))); done()
}
export async function markAllRead() { await createClient().rpc('mark_all_notifications_read'); done() }
export async function markRead(fd: FormData) { await createClient().rpc('mark_notification_read', { nid: str(fd, 'id') }); done() }
export async function savePushSubscription(sub: { endpoint?: string; p256dh?: string; auth?: string }): Promise<S> {
  const { user } = await getSession()
  if (!sub.endpoint || !sub.p256dh || !sub.auth) return { error: 'Inscrição inválida.' }
  const { error } = await serviceClient().from('push_subscriptions').upsert({ user_id: user.id, endpoint: sub.endpoint, p256dh: sub.p256dh, auth: sub.auth }, { onConflict: 'endpoint' })
  return error ? { error: 'Não foi possível salvar a inscrição do dispositivo.' } : { ok: 'ok' }
}
export async function removePushSubscription(endpoint: string) { const { supabase } = await getSession(); await supabase.from('push_subscriptions').delete().eq('endpoint', endpoint) }
export async function testPushAction(): Promise<S> {
  const { user, profile } = await getSession()
  try {
    const r = await notifyUsers([user.id], { title: 'Teste de notificação', body: 'Push funcionando neste dispositivo!', url: profile.role === 'admin' ? '/admin' : '/cliente', category: 'atualizacao', audience: profile.role === 'admin' ? 'admin' : 'client', clientId: profile.client_id })
    return r.pushed > 0 ? { ok: `Notificação enviada (${r.pushed} dispositivo(s)).` } : { error: 'Nenhum dispositivo inscrito ainda para este usuário.' }
  } catch (e: any) { return { error: e?.message || 'Erro ao enviar teste.' } }
}
export async function setClientActive(fd: FormData) {
  const { supabase } = await requireAdmin(); const id = str(fd, 'id'), on = fd.get('active') === 'true'
  await supabase.from('clients').update({ contract_status: on ? 'active' : 'paused' }).eq('id', id)
  await supabase.from('profiles').update({ active: on }).eq('client_id', id); done()
}
export async function addClientUser(_: S, fd: FormData): Promise<S> {
  await requireAdmin(); const email = str(fd, 'email'), password = String(fd.get('password') ?? '')
  if (!email || password.length < 8) return { error: 'Informe o e-mail e uma senha provisória de ao menos 8 caracteres.' }
  const svc = serviceClient(); const { data: u, error } = await svc.auth.admin.createUser({ email, password, email_confirm: true })
  if (error || !u.user) return { error: 'Não foi possível criar o login: ' + (error?.message ?? '') }
  const { error: pe } = await svc.from('profiles').insert({ id: u.user.id, role: 'client', client_id: str(fd, 'client_id'), full_name: str(fd, 'name') || email })
  if (pe) { await svc.auth.admin.deleteUser(u.user.id); return { error: pe.message } }
  done(); return { ok: 'Usuário associado ao cliente.' }
}
