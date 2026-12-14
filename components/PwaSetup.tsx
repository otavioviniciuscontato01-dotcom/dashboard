'use client'
import { useEffect, useState } from 'react'

export function PwaSetup() {
  const [prompt, setPrompt] = useState<any>(null)
  const [iosGuide, setIosGuide] = useState(false)
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {})
    }
    const standalone = (navigator as any).standalone || matchMedia('(display-mode: standalone)').matches
    if (standalone || localStorage.getItem('pwa_dismissed') === '1') return

    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
    if (ios) setIosGuide(true)

    const onPrompt = (e: any) => { e.preventDefault(); setPrompt(e) }
    const onInstalled = () => { setPrompt(null); setHidden(true) }
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => { window.removeEventListener('beforeinstallprompt', onPrompt); window.removeEventListener('appinstalled', onInstalled) }
  }, [])

  function dismiss() {
    localStorage.setItem('pwa_dismissed', '1')
    setHidden(true)
  }

  async function install() {
    if (!prompt) return
    prompt.prompt()
    const { outcome } = await prompt.userChoice
    if (outcome === 'accepted') setHidden(true)
    setPrompt(null)
  }

  if (hidden || (!prompt && !iosGuide)) return null

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 14,
        left: 14,
        right: 14,
        maxWidth: 420,
        margin: '0 auto',
        background: '#111827',
        color: '#fff',
        borderRadius: 12,
        padding: '12px 14px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        zIndex: 30,
        boxShadow: '0 8px 24px rgba(0,0,0,.22)',
        fontSize: 13.5,
      }}
    >
      <div style={{ lineHeight: 1.35 }}>
        <b style={{ display: 'block', marginBottom: 2 }}>Instalar JM Climatização</b>
        {prompt ? (
          <span style={{ color: '#cbd5e1' }}>Adicione à tela inicial do celular.</span>
        ) : (
          <span style={{ color: '#cbd5e1' }}>No Safari, toque em <b>Compartilhar</b> → <b>Adicionar à Tela de Início</b>.</span>
        )}
      </div>
      <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
        {prompt && (
          <button className="btn lime" type="button" onClick={install} style={{ padding: '6px 12px' }}>
            Instalar
          </button>
        )}
        <button
          type="button"
          onClick={dismiss}
          aria-label="Fechar aviso"
          style={{ background: 'transparent', border: '1px solid #334155', color: '#cbd5e1', borderRadius: 8, padding: '6px 10px', cursor: 'pointer' }}
        >
          ✕
        </button>
      </div>
    </div>
  )
}
