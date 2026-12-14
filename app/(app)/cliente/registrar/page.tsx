import { requireClient } from '@/lib/auth'
import { Form, Submit } from '@/components/Form'
import { saveResult } from '@/lib/actions'
import { today, fmtDate } from '@/lib/metrics'
export default async function Register({ searchParams }: { searchParams: { date?: string } }) {
  const { supabase } = await requireClient(); const date = /^\d{4}-\d{2}-\d{2}$/.test(searchParams.date || '') && searchParams.date! <= today() ? searchParams.date! : today()
  const { data: x } = await supabase.from('daily_results').select('*').eq('date', date).maybeSingle()
  const n = (k: string, l: string) => <label>{l}<input name={k} type="number" min="0" inputMode="numeric" defaultValue={x?.[k] ?? 0} /></label>
  return (<><div className="head"><h1>Registrar resultados</h1></div>
    <div className="panel" style={{ maxWidth: 640 }}><Form action={saveResult} key={date}><div className="fg"><label className="wide">Data<input type="date" name="date" defaultValue={date} max={today()} /></label></div>
      {x && <p className="empty">Já existe um registro de {fmtDate(date)}. Ao salvar, ele será atualizado.</p>}
      <div className="fg big-in">{n('contacts', 'Quantas pessoas entraram em contato?')}{n('interested', 'Quantas demonstraram interesse?')}{n('quotes_sent', 'Quantos orçamentos foram enviados?')}{n('sales', 'Quantas vendas foram fechadas?')}
        <label className="wide">Valor total das vendas (R$)<input name="revenue" inputMode="decimal" defaultValue={x ? String(x.revenue).replace('.', ',') : '0'} /></label>
        <label className="wide" style={{ fontWeight: 400 }}>Observações (opcional)<textarea name="notes" rows={2} defaultValue={x?.notes ?? ''} /></label></div><Submit big>Salvar resultados</Submit></Form></div></>)
}
