import Link from 'next/link'
import { getSession } from '@/lib/auth'
import { PushSetup } from '@/components/PushSetup'
import { Empty } from '@/components/ui'
import { markAllRead, markRead } from '@/lib/actions'
import { fmtDateTime } from '@/lib/time'
export default async function Notifications() {
  const { supabase } = await getSession()
  const { data } = await supabase.from('notifications').select('*').order('created_at', { ascending: false }).limit(100)
  const unread = (data ?? []).filter((n) => !n.read_at).length
  return (<main><div className="head"><h1>Notificações</h1>{unread > 0 && <form action={markAllRead}><button className="btn">Marcar todas como lidas</button></form>}</div>
    <PushSetup />
    <div className="panel">{(data ?? []).map((n) => (<div key={n.id} className={'note' + (n.read_at ? '' : ' unread')}>
      <Link href={`/ir/${n.id}`} className="nt"><b>{n.title}</b><span>{n.body}</span><small>{fmtDateTime(n.created_at)} · <span className="pill">{n.category}</span> · {n.read_at ? 'lida' : 'não lida'}</small></Link>
      {!n.read_at && <form action={markRead}><input type="hidden" name="id" value={n.id} /><button className="link">Marcar como lida</button></form>}</div>))}
      {!data?.length && <Empty>Nenhuma notificação por enquanto.</Empty>}</div></main>)
}
