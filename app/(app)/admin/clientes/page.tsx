import Link from 'next/link'
import { requireAdmin } from '@/lib/auth'
import { Form, Submit } from '@/components/Form'
import { ClientFields } from '@/components/ClientFields'
import { createClientAction } from '@/lib/actions'
import { brl } from '@/lib/metrics'
const ST: any = { active: 'Ativo', paused: 'Pausado', ended: 'Encerrado' }
export default async function Clients() {
  const { supabase } = await requireAdmin(); const { data } = await supabase.from('clients').select('*').order('company')
  return (<><div className="head"><h1>Clientes</h1></div>
    <div className="panel scroll"><table className="tbl"><thead><tr><th>Empresa</th><th>Responsável</th><th>Segmento</th><th>Status</th><th className="n">Orçamento/mês</th></tr></thead><tbody>
      {(data ?? []).map((c) => (<tr key={c.id}><td><Link href={`/admin/clientes/${c.id}`}><b>{c.company}</b></Link></td><td>{c.contact_name}</td><td>{c.segment}</td><td><span className="pill">{ST[c.contract_status]}</span></td><td className="n">{brl(c.monthly_budget)}</td></tr>))}
      {!data?.length && <tr><td colSpan={5} className="empty">Nenhum cliente ainda. Cadastre o primeiro abaixo.</td></tr>}</tbody></table></div>
    <div className="panel" style={{ marginTop: 14 }}><h2>Novo cliente</h2><Form action={createClientAction}><ClientFields create /><Submit>Cadastrar cliente</Submit></Form></div></>)
}
