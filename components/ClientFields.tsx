export function ClientFields({ c, create }: { c?: any; create?: boolean }) {
  return (<><div className="fg">
    <label>Empresa<input name="company" required defaultValue={c?.company} /></label><label>Responsável<input name="contact_name" defaultValue={c?.contact_name} /></label>
    <label>{create ? 'E-mail (será o login)' : 'E-mail'}<input name="email" type="email" required defaultValue={c?.email} /></label><label>Telefone<input name="phone" defaultValue={c?.phone} /></label>
    <label>Segmento<input name="segment" defaultValue={c?.segment} /></label><label>Site<input name="website" defaultValue={c?.website} /></label>
    <label>Data de início<input name="start_date" type="date" defaultValue={c?.start_date} /></label>
    <label>Contrato<select name="contract_status" defaultValue={c?.contract_status || 'active'}><option value="active">Ativo</option><option value="paused">Pausado</option><option value="ended">Encerrado</option></select></label>
    <label>Orçamento mensal de anúncios (R$)<input name="monthly_budget" inputMode="decimal" defaultValue={c?.monthly_budget ?? ''} /></label>
    {create && <label>Senha provisória (mín. 8)<input name="password" type="text" minLength={8} required /></label>}
    <label className="wide">Observações internas<textarea name="notes" rows={3} defaultValue={c?.notes} /></label></div></>)
}
