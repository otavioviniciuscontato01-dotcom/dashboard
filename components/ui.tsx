import { brl } from '@/lib/metrics'
export { Chart } from './Chart'
export const Mark = () => (<img src="/logo.png" alt="JM Climatização" width={40} height={40} style={{ objectFit: 'contain', borderRadius: 8, background: '#fff' }} />)
export function Stat({ label, value, hint, tone }: { label: string; value: string | number | null; hint?: string; tone?: 'lime' | 'violet' | 'dark' }) {
  const none = value === null || value === 'Sem dados'
  return (<div className={'stat ' + (tone || '')}><span className="sl">{label}</span><strong className={none ? 'none' : ''}>{none ? 'Sem dados' : value}</strong>{hint && <em>{hint}</em>}</div>)
}
export const Money = ({ v }: { v: number }) => <>{brl(v)}</>
export function Empty({ children }: { children: React.ReactNode }) { return <p className="empty">{children}</p> }
export function Filters({ clients, c, p, g }: { clients?: { id: string; company: string }[]; c?: string; p: number; g?: string }) {
  return (<form className="filters" method="get">
    {clients && <label>Cliente<select name="c" defaultValue={c || ''}><option value="">Todos</option>{clients.map((x) => <option key={x.id} value={x.id}>{x.company}</option>)}</select></label>}
    <label>Período<select name="p" defaultValue={p}>{[[1, 'Hoje'], [7, '7 dias'], [30, '30 dias'], [90, '90 dias'], [365, '12 meses']].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
    {g !== undefined && <label>Agrupar<select name="g" defaultValue={g}><option value="day">Dia</option><option value="week">Semana</option><option value="month">Mês</option></select></label>}
    <button className="btn">Aplicar</button></form>)
}
