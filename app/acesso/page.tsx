import { logout } from '@/lib/actions'
export default function Acesso({ searchParams }: { searchParams: { m?: string } }) {
  return (<div className="login"><div className="panel"><h1 style={{ marginBottom: 8 }}>Acesso indisponível</h1>
    <p className="empty">{searchParams.m === 'inativo' ? 'Seu acesso foi desativado. Fale com o administrador.' : 'Sua conta ainda não tem perfil de acesso. Fale com o administrador.'}</p>
    <form action={logout}><button className="btn">Sair</button></form></div></div>)
}
