import { createClient } from '@supabase/supabase-js'
// Somente servidor. Usado apenas depois de confirmar que quem chama é admin.
export const serviceClient = () =>
  createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } })
