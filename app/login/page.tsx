import { Form, Submit } from '@/components/Form'
import { Mark } from '@/components/ui'
import { login } from '@/lib/actions'
export default function Login({ searchParams }: { searchParams: { erro?: string } }) {
  return (<div className="login"><div className="panel"><div className="brand"><Mark />JM Climatização</div>
    <h1 style={{ marginBottom: 6 }}>Entrar</h1><p className="empty" style={{ marginBottom: 16 }}>Use o e-mail e a senha que você recebeu.</p>
    <Form action={login}><div className="fg"><label className="wide">E-mail<input name="email" type="email" required autoComplete="email" /></label>
      <label className="wide">Senha<input name="password" type="password" required autoComplete="current-password" /></label></div><Submit>Entrar</Submit></Form></div></div>)
}
