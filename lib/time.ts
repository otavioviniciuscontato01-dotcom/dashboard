export function nowRecife() {
  const now = new Date()
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Recife', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now)
  const g = (t: string) => p.find((x) => x.type === t)!.value
  const h = Number(g('hour')), m = Number(g('minute'))
  const date = `${g('year')}-${g('month')}-${g('day')}`
  const weekday = new Date(`${date}T12:00:00Z`).getUTCDay()
  return { date, minutes: h * 60 + m, weekday }
}
export const toMinutes = (t: string) => { const [h, m] = t.split(':'); return Number(h) * 60 + Number(m) }
export const fmtDateTime = (iso: string) => new Date(iso).toLocaleString('pt-BR', { timeZone: 'America/Recife', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', ' às')
