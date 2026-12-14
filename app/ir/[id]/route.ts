import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
export async function GET(req: Request, { params }: { params: { id: string } }) {
  const sb = createClient(); const { data: { user } } = await sb.auth.getUser()
  if (!user) return NextResponse.redirect(new URL('/login', req.url))
  const { data: n } = await sb.from('notifications').select('url').eq('id', params.id).maybeSingle()
  await sb.rpc('mark_notification_read', { nid: params.id })
  const u = n?.url || '/'
  return NextResponse.redirect(new URL(u.startsWith('/') && !u.startsWith('//') ? u : '/', req.url))
}
