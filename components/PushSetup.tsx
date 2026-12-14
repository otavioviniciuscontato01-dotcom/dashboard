'use client'
import { useEffect, useState } from 'react'
import { savePushSubscription, removePushSubscription, testPushAction } from '@/lib/actions'
const b64 = (s: string) => { const p = '='.repeat((4 - (s.length % 4)) % 4), r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from([...r].map((c) => c.charCodeAt(0))) }
export function PushSetup() {
  const [st, setSt] = useState('loading'), [msg, setMsg] = useState('')
  const [installPrompt, setInstallPrompt] = useState<any>(null)
  const [installed, setInstalled] = useState(false)
  const [isIos, setIsIos] = useState(false)
  useEffect(() => {
    const onPrompt = (e: any) => { e.preventDefault(); setInstallPrompt(e) }
    const onInstalled = () => { setInstalled(true); setInstallPrompt(null) }
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    ;(async () => {
      const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
      const standalone = (navigator as any).standalone || matchMedia('(display-mode: standalone)').matches
      setIsIos(ios); setInstalled(standalone)
      if (ios && !standalone) return setSt('ios')
      if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) return setSt('unsupported')
      if (!process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY) return setSt('novapid')
      if (Notification.permission === 'denied') return setSt('denied')
      const reg = await navigator.serviceWorker.register('/sw.js'); setSt((await reg.pushManager.getSubscription()) ? 'on' : 'off')
    })()
    return () => { window.removeEventListener('beforeinstallprompt', onPrompt); window.removeEventListener('appinstalled', onInstalled) }
  }, [])
  async function installApp() {
    if (!installPrompt) return
    installPrompt.prompt()
    const { outcome } = await installPrompt.userChoice
    if (outcome === 'accepted') { setInstalled(true); setInstallPrompt(null) }
  }
  async function enable() {
    setMsg(''); const perm = await Notification.requestPermission(); if (perm !== 'granted') return setSt('denied')
    try {
      const reg = await navigator.serviceWorker.register('/sw.js'); await navigator.serviceWorker.ready
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!) as any })
      const j: any = sub.toJSON(); const r = await savePushSubscription({ endpoint: j.endpoint, p256dh: j.keys?.p256dh, auth: j.keys?.auth })
      if (r.error) { setMsg(r.error); return } setSt('on')
    } catch { setMsg('Não foi possível ativar as notificações neste dispositivo.') }
  }
  async function disable() { const reg = await navigator.serviceWorker.getRegistration('/sw.js'); const sub = await reg?.pushManager.getSubscription(); if (sub) { await removePushSubscription(sub.endpoint); await sub.unsubscribe() } setSt('off') }
  async function sendTest() { setMsg(''); const r = await testPushAction(); setMsg(r.ok || r.error || '') }
  const T: Record<string, string> = {
    loading: 'Verificando este dispositivo…', unsupported: 'Este navegador não suporta notificações push.', novapid: 'O servidor ainda não tem as chaves de push configuradas (VAPID). Veja o README.',
    denied: 'As notificações estão bloqueadas. Libere nas configurações do navegador ou do iPhone (Ajustes > Notificações) e volte aqui.',
    ios: 'No iPhone, as notificações só funcionam com o app instalado: toque em Compartilhar, depois em "Adicionar à Tela de Início", abra o Tráfego Desk por esse ícone e ative aqui. Requer iOS 16.4 ou superior.',
    off: 'Receba avisos no celular mesmo com o site fechado.', on: 'Notificações push ativas neste dispositivo.' }
  return (<><div className="panel" style={{ marginBottom: 14 }}><h2>Instalar aplicativo (PWA)</h2>
    {installed ? <p className="empty">Aplicativo instalado neste dispositivo.</p>
      : installPrompt ? <><p className="empty">Instale o Tráfego Desk na tela inicial para abrir como aplicativo e receber notificações.</p><button className="btn lime" onClick={installApp}>Instalar aplicativo</button></>
      : isIos ? <p className="empty">No iPhone/iPad: abra no Safari, toque em <b>Compartilhar</b> e depois em <b>&ldquo;Adicionar à Tela de Início&rdquo;</b>.</p>
      : <p className="empty">No Android/Desktop: use o ícone de instalar na barra de endereço do navegador (ou menu → <b>Instalar aplicativo</b>).</p>}
  </div>
  <div className="panel" style={{ marginBottom: 14 }}><h2>Notificações no celular</h2><p className="empty">{T[st]}</p>
    {st === 'off' && <button className="btn lime" onClick={enable}>Ativar notificações</button>}
    {st === 'on' && <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}><button className="btn lime" onClick={sendTest}>Testar notificação</button><button className="btn" onClick={disable}>Desativar neste dispositivo</button></div>}
    {msg && <p className={msg.includes('Erro') || msg.includes('Não') || msg.includes('Nenhum') ? 'msg err' : 'msg ok'}>{msg}</p>}</div></>)
}
