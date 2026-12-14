import webpush from 'web-push'
import { serviceClient } from '@/lib/supabase/admin'
type N = { title: string; body: string; url: string; category: string; audience: 'admin' | 'client'; clientId?: string | null }
let ready = false
function init() {
  if (ready) return true
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY, priv = process.env.VAPID_PRIVATE_KEY
  if (!pub || !priv) return false
  webpush.setVapidDetails(process.env.VAPID_SUBJECT || 'mailto:contato@example.com', pub, priv); ready = true; return true
}
// Cria a notificação na central e envia push real aos dispositivos inscritos. Sem VAPID configurado, só cria a notificação interna.
export async function notifyUsers(userIds: string[], n: N) {
  if (!userIds.length) return { created: 0, pushed: 0 }
  const svc = serviceClient()
  const { data, error } = await svc.from('notifications').insert(userIds.map((u) => ({ user_id: u, audience: n.audience, client_id: n.clientId ?? null, title: n.title, body: n.body, url: n.url, category: n.category }))).select('id, user_id')
  if (error || !data) throw error
  let pushed = 0
  if (init()) {
    const { data: subs } = await svc.from('push_subscriptions').select('*').in('user_id', userIds)
    for (const nt of data) for (const s of (subs ?? []).filter((x) => x.user_id === nt.user_id)) {
      try { await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify({ title: n.title, body: n.body, url: '/ir/' + nt.id }), { TTL: 3600 }); pushed++ }
      catch (e: any) { if (e.statusCode === 404 || e.statusCode === 410) await svc.from('push_subscriptions').delete().eq('id', s.id) }
    }
  }
  return { created: data.length, pushed }
}
export async function adminIds() { const { data } = await serviceClient().from('profiles').select('id').eq('role', 'admin').eq('active', true); return (data ?? []).map((x) => x.id as string) }
export async function clientUserIds(clientId: string) { const { data } = await serviceClient().from('profiles').select('id').eq('client_id', clientId).eq('active', true); return (data ?? []).map((x) => x.id as string) }
