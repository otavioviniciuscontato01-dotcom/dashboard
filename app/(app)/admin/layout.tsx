import { requireAdmin } from '@/lib/auth'
export default async function L({ children }: { children: React.ReactNode }) { await requireAdmin(); return <main>{children}</main> }
