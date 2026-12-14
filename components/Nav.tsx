'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
const IC: Record<string, string> = {
  home: 'M3 11l9-8 9 8M5 10v10h14V10', users: 'M16 20v-1a4 4 0 00-4-4H7a4 4 0 00-4 4v1M9.5 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7M21 20v-1a4 4 0 00-3-3.9', camp: 'M3 11v2l13 5V6L3 11zM19 9a4 4 0 010 6',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2', clock: 'M12 7v5l3 2M21 12a9 9 0 11-18 0 9 9 0 0118 0', send: 'M22 2L11 13M22 2l-7 20-4-9-9-4 20-7', bell: 'M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 01-3.4 0',
  file: 'M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8l-5-5zM14 3v5h5', set: 'M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4', edit: 'M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4 12.5-12.5z', list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01' }
export function Nav({ items }: { items: { group: string; links: { href: string; label: string; i: string }[] }[] }) {
  const path = usePathname()
  const close = () => { const el = document.getElementById('mt') as HTMLInputElement | null; if (el) el.checked = false }
  return (<nav>{items.map((g) => (<div key={g.group}><p className="grp">{g.group}</p>
    {g.links.map((l) => { const on = l.href.split('/').length <= 2 ? path === l.href : path.startsWith(l.href)
      return <Link key={l.href} href={l.href} onClick={close} className={'nl' + (on ? ' on' : '')}><svg viewBox="0 0 24 24" aria-hidden><path d={IC[l.i]} /></svg>{l.label}</Link> })}</div>))}</nav>)
}
