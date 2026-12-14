import Link from 'next/link'
import { getSession } from '@/lib/auth'
import { logout } from '@/lib/actions'
import { Nav } from '@/components/Nav'
import { Mark } from '@/components/ui'
import { PwaSetup } from '@/components/PwaSetup'
import { fmtDateTime } from '@/lib/time'
const ADMIN = [{ group: 'Operação', links: [{ href: '/admin', label: 'Visão geral', i: 'home' }, { href: '/admin/clientes', label: 'Clientes', i: 'users' }, { href: '/admin/campanhas', label: 'Campanhas', i: 'camp' }, { href: '/admin/resultados', label: 'Resultados', i: 'chart' }] },
  { group: 'Gestão', links: [{ href: '/admin/atividades', label: 'Atividades', i: 'clock' }, { href: '/admin/atualizacoes', label: 'Atualizações', i: 'send' }, { href: '/admin/lembretes', label: 'Lembretes', i: 'bell' }, { href: '/admin/relatorios', label: 'Relatórios', i: 'file' }, { href: '/admin/configuracoes', label: 'Configurações', i: 'set' }] }]
const CLIENT = [{ group: 'Meu negócio', links: [{ href: '/cliente', label: 'Meu painel', i: 'home' }, { href: '/cliente/resultados', label: 'Meus resultados', i: 'chart' }, { href: '/cliente/registrar', label: 'Registrar resultados', i: 'edit' }, { href: '/cliente/atualizacoes', label: 'Atualizações', i: 'send' }, { href: '/cliente/historico', label: 'Histórico', i: 'list' }] }]
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { supabase, profile } = await getSession(); const admin = profile.role === 'admin'
  const [{ data: co }, { count }, { data: last }] = await Promise.all([admin ? Promise.resolve({ data: null }) : supabase.from('my_company').select('company').maybeSingle(),
    supabase.from('notifications').select('id', { count: 'exact', head: true }).is('read_at', null), supabase.rpc('last_daily_update')])
  const company = (co as any)?.company ?? ''
  return (<div className="shell"><PwaSetup /><input type="checkbox" id="mt" hidden />
    <aside className="rail"><div className="brand"><Mark />JM Climatização<label htmlFor="mt" className="close-nav" aria-label="Fechar menu">✕</label></div>
      <Nav items={admin ? ADMIN : CLIENT} /><div className="me"><b>{profile.full_name || (admin ? 'Administrador' : company)}</b><span>{admin ? 'Administrador' : company}</span>
        <form action={logout}><button className="link">Sair</button></form></div></aside><label htmlFor="mt" className="backdrop" aria-hidden="true" />
    <div><div className="top"><label htmlFor="mt" className="menu">Menu</label><span className="crumb">{admin ? 'Painel do administrador' : company}</span>
      <span className="upd">{last ? `Última atualização: ${fmtDateTime(last as string)}` : 'Aguardando a primeira atualização das 21:00'}</span>
      <Link href="/notificacoes" className="bell" aria-label={`Notificações${count ? `, ${count} não lidas` : ''}`}><svg viewBox="0 0 24 24"><path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 01-3.4 0" /></svg>{!!count && <i>{count}</i>}</Link></div>{children}</div></div>)
}
