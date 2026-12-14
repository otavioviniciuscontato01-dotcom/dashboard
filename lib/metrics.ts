export const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Recife' })
export function fromDate(p: number) { const d = new Date(today() + 'T12:00:00'); d.setDate(d.getDate() - (p - 1)); return d.toISOString().slice(0, 10) }
export function dayList(p: number) { return Array.from({ length: p }, (_, i) => { const d = new Date(today() + 'T12:00:00'); d.setDate(d.getDate() - (p - 1 - i)); return d.toISOString().slice(0, 10) }) }
export const brl = (n: number) => Number(n || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
export const num = (n: number) => Number(n || 0).toLocaleString('pt-BR')
export const pct = (n: number) => (isFinite(n) ? n.toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '%' : '—')
export const fmtDate = (d: string) => d.split('-').reverse().join('/')
export const sum = (rows: any[], k: string) => rows.reduce((a, r) => a + Number(r[k] || 0), 0)
export const period = (v?: string) => ([1, 7, 30, 90, 365].includes(Number(v)) ? Number(v) : 30)
export function seriesByDay(rows: any[], p: number, k: string) {
  const days = dayList(p); const m: Record<string, number> = {}
  rows.forEach((r) => (m[r.date] = (m[r.date] || 0) + Number(r[k] || 0)))
  return { labels: days.map((d) => d.slice(8) + '/' + d.slice(5, 7)), values: days.map((d) => m[d] || 0) }
}
function key(d: string, g: string) {
  if (g === 'month') return d.slice(0, 7)
  if (g === 'week') { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x.toISOString().slice(0, 10) }
  return d
}
export function groupResults(rows: any[], g: string) {
  const m = new Map<string, any>()
  rows.forEach((r) => {
    const k = key(r.date, g); const o = m.get(k) || { k, contacts: 0, interested: 0, quotes_sent: 0, sales: 0, revenue: 0 }
    ;['contacts', 'interested', 'quotes_sent', 'sales', 'revenue'].forEach((f) => (o[f] += Number(r[f] || 0))); m.set(k, o)
  })
  return [...m.values()].sort((a, b) => b.k.localeCompare(a.k))
}
