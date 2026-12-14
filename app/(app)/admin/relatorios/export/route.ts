import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { fromDate, period } from '@/lib/metrics'
export async function GET(req: Request) {
  const supabase = createClient(); const { data: { user } } = await supabase.auth.getUser()
  const { data: prof } = user ? await supabase.from('profiles').select('role').eq('id', user.id).single() : { data: null }
  if (prof?.role !== 'admin') return new NextResponse('Acesso negado', { status: 403 })
  const u = new URL(req.url), p = period(u.searchParams.get('p') || undefined), c = u.searchParams.get('c'), kind = u.searchParams.get('kind') === 'metrics' ? 'metrics' : 'results'
  const table = kind === 'metrics' ? 'campaign_metrics' : 'daily_results'
  let q = supabase.from(table).select(kind === 'metrics' ? '*, clients(company), campaigns(name)' : '*, clients(company)').gte('date', fromDate(p)).order('date'); if (c) q = q.eq('client_id', c)
  const { data } = await q; const esc = (v: any) => '"' + String(v ?? '').replace(/"/g, '""') + '"'
  const cols = kind === 'metrics' ? ['date', 'cliente', 'campanha', 'spend', 'impressions', 'clicks', 'conversions', 'leads', 'source'] : ['date', 'cliente', 'contacts', 'interested', 'quotes_sent', 'sales', 'revenue', 'notes']
  const lines = [cols.join(',')].concat((data ?? []).map((r: any) => cols.map((k) => esc(k === 'cliente' ? r.clients?.company : k === 'campanha' ? r.campaigns?.name : r[k])).join(',')))
  return new NextResponse('\uFEFF' + lines.join('\n'), { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${kind}-${p}d.csv"` } })
}
