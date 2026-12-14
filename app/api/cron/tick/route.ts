import { NextResponse } from 'next/server'
import { serviceClient } from '@/lib/supabase/admin'
import { adminIds, clientUserIds, notifyUsers } from '@/lib/push'
import { nowRecife, toMinutes } from '@/lib/time'
export const dynamic = 'force-dynamic'
async function run(req: Request) {
  if (!process.env.CRON_SECRET || req.headers.get('authorization') !== `Bearer ${process.env.CRON_SECRET}`) return new NextResponse('Não autorizado', { status: 401 })
  const svc = serviceClient(), { date, minutes, weekday } = nowRecife(), out: any = { date, reminders: 0, weekday2030: 'não é a hora', consolidation: 'não é a hora' }
  // 1) Lembretes do administrador: dispara dentro de 30 min após o horário, uma vez por dia (claim atômico)
  const { data: rem } = await svc.from('reminders').select('*').eq('active', true)
  const admins = await adminIds()
  for (const r of rem ?? []) {
    const t = toMinutes(String(r.send_time)); if (minutes < t || minutes - t >= 30) continue
    const { data: claimed } = await svc.from('reminders').update({ last_sent_on: date }).eq('id', r.id).or(`last_sent_on.is.null,last_sent_on.neq.${date}`).select('id')
    if (!claimed?.length) continue
    let body = r.message, url = '/admin'
    if (r.client_id) { const { data: c } = await svc.from('clients').select('company').eq('id', r.client_id).single(); body = `${c?.company ?? 'Cliente'}: ${r.message}`; url = `/admin/clientes/${r.client_id}` }
    await notifyUsers(admins, { title: r.title, body, url, category: 'lembrete', audience: 'admin', clientId: r.client_id }); out.reminders++
  }
  // 2) Aviso de segunda a sexta às 20:30 (America/Recife), uma vez por dia útil
  if (weekday >= 1 && weekday <= 5 && minutes >= 20 * 60 + 30 && minutes < 21 * 60) {
    const { error: claim2030 } = await svc.from('job_runs').insert({ job: 'weekday_2030', run_date: date })
    if (claim2030) out.weekday2030 = claim2030.code === '23505' ? 'já enviado hoje' : 'erro: ' + claim2030.message
    else {
      try {
        const { data: clients } = await svc.from('clients').select('id').eq('contract_status', 'active')
        let notified = 0
        for (const c of clients ?? []) {
          const ids = await clientUserIds(c.id)
          if (ids.length) {
            await notifyUsers(ids, { title: 'Lembrete das 20:30', body: 'Não esqueça de registrar os resultados de hoje no Tráfego Desk.', url: '/cliente/registrar', category: 'lembrete', audience: 'client', clientId: c.id })
            notified += ids.length
          }
        }
        await notifyUsers(admins, { title: 'Lembrete das 20:30', body: 'Confira e atualize os dados das campanhas de hoje.', url: '/admin', category: 'lembrete', audience: 'admin' })
        await svc.from('job_runs').update({ status: 'ok', finished_at: new Date().toISOString(), details: { clientsNotified: notified } }).eq('job', 'weekday_2030').eq('run_date', date)
        out.weekday2030 = 'enviado'
      } catch (e: any) {
        await svc.from('job_runs').update({ status: 'error', finished_at: new Date().toISOString(), details: { error: String(e?.message ?? e) } }).eq('job', 'weekday_2030').eq('run_date', date)
        out.weekday2030 = 'erro'
      }
    }
  }
  // 3) Atualização diária às 21:00 (America/Recife), uma vez por dia; tolera atraso de até 3h
  if (minutes >= 21 * 60 && minutes < 24 * 60) {
    const { error: claim } = await svc.from('job_runs').insert({ job: 'daily_consolidation', run_date: date })
    if (claim) out.consolidation = claim.code === '23505' ? 'já executada hoje' : 'erro: ' + claim.message
    else {
      try {
        const { data: clients } = await svc.from('clients').select('id, company').eq('contract_status', 'active')
        const withData: string[] = [], without: string[] = []
        for (const c of clients ?? []) {
          const [{ count: a }, { count: b }] = await Promise.all([svc.from('daily_results').select('id', { count: 'exact', head: true }).eq('client_id', c.id).eq('date', date), svc.from('campaign_metrics').select('id', { count: 'exact', head: true }).eq('client_id', c.id).eq('date', date)])
          if ((a ?? 0) + (b ?? 0) > 0) { withData.push(c.company); await notifyUsers(await clientUserIds(c.id), { title: 'Resultados atualizados', body: 'Os resultados da sua campanha foram atualizados.', url: '/cliente', category: 'resultados', audience: 'client', clientId: c.id }) } else without.push(c.company)
        }
        await notifyUsers(admins, { title: 'Atualização das 21:00 concluída', body: `${withData.length} cliente(s) com dados hoje. Sem registro: ${without.length ? without.join(', ') : 'nenhum'}.`, url: '/admin/relatorios', category: 'atualizacao', audience: 'admin' })
        await svc.from('job_runs').update({ status: 'ok', finished_at: new Date().toISOString(), details: { withData: withData.length, without: without.length } }).eq('job', 'daily_consolidation').eq('run_date', date)
        out.consolidation = 'concluída'
      } catch (e: any) { await svc.from('job_runs').update({ status: 'error', finished_at: new Date().toISOString(), details: { error: String(e?.message ?? e) } }).eq('job', 'daily_consolidation').eq('run_date', date); out.consolidation = 'erro' }
    }
  }
  return NextResponse.json(out)
}
export const GET = run, POST = run
