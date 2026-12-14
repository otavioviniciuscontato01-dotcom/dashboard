'use client'
import { useFormState, useFormStatus } from 'react-dom'
export function Form({ action, children, className }: { action: any; children: React.ReactNode; className?: string }) {
  const [s, f] = useFormState(action, {} as any)
  return (<form action={f} className={className}>{children}
    {s?.error && <p className="msg err" role="alert">{s.error}</p>}
    {s?.ok && <p className="msg ok" role="status">{s.ok}</p>}</form>)
}
export function Submit({ children, big }: { children: React.ReactNode; big?: boolean }) {
  const { pending } = useFormStatus()
  return <button className={'btn lime' + (big ? ' big' : '')} disabled={pending}>{pending ? 'Salvando…' : children}</button>
}
