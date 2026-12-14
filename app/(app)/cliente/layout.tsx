import { requireClient } from '@/lib/auth'
export default async function L({ children }: { children: React.ReactNode }) { await requireClient(); return <main>{children}</main> }
