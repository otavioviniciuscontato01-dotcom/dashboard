import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
export async function getSession() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  const { data: profile } = await supabase.from('profiles').select('id, role, client_id, full_name, active').eq('id', user.id).single()
  if (!profile) redirect('/acesso')
  if (profile.active === false) redirect('/acesso?m=inativo')
  return { supabase, user, profile }
}
export async function requireAdmin() {
  const s = await getSession()
  if (s.profile.role !== 'admin') redirect('/cliente')
  return s
}
export async function requireClient() {
  const s = await getSession()
  if (s.profile.role !== 'client') redirect('/admin')
  return s
}
