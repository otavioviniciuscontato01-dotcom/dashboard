'use client'
import { useState } from 'react'
import { brl, num } from '@/lib/metrics'

type Series = { name: string; color: string; values: number[]; dash?: boolean }

export function Chart({ labels, series, has = true }: { has?: boolean; labels: string[]; series: Series[] }) {
  const [hover, setHover] = useState<number | null>(null)
  if (!has) return <p className="empty">Nenhum resultado registrado neste período.</p>

  const W = 640, H = 200, P = 8
  const max = Math.max(1, ...series.flatMap((s) => s.values))
  const len = Math.max(1, labels.length - 1)
  const x = (i: number) => P + (i * (W - 2 * P)) / len
  const y = (v: number) => H - P - (v / max) * (H - 2 * P)
  const path = (vals: number[]) => vals.map((v, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1)).join(' ')
  const fmtVal = (name: string, v: number) => (name.includes('R$') ? brl(v) : num(v))

  function onMove(clientX: number, rect: DOMRect) {
    if (!labels.length || rect.width <= 0) return
    const rel = Math.max(0, Math.min(1, ((clientX - rect.left) / rect.width * W - P) / (W - 2 * P)))
    setHover(Math.round(rel * (labels.length - 1)))
  }

  return (
    <div className="chart" style={{ position: 'relative' }}>
      <div className="legend">
        {series.map((s) => (
          <span key={s.name}>
            <i style={{ background: s.color }} />
            {s.name}: <b>{fmtVal(s.name, s.values.reduce((a, b) => a + b, 0))}</b>
          </span>
        ))}
      </div>

      {hover !== null && labels[hover] && (
        <div
          style={{
            position: 'absolute',
            top: 32,
            left: `${Math.min(72, Math.max(4, (hover / len) * 100))}%`,
            background: '#0f172a',
            color: '#fff',
            padding: '6px 10px',
            borderRadius: 8,
            fontSize: 12,
            lineHeight: 1.4,
            pointerEvents: 'none',
            zIndex: 5,
            boxShadow: '0 4px 14px rgba(0,0,0,.18)',
            whiteSpace: 'nowrap',
          }}
        >
          <div style={{ fontWeight: 700, marginBottom: 2 }}>{labels[hover]}</div>
          {series.map((s) => (
            <div key={s.name} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 8, height: 8, borderRadius: 99, background: s.color, display: 'inline-block' }} />
              <span>{s.name}:</span>
              <b>{fmtVal(s.name, s.values[hover] ?? 0)}</b>
            </div>
          ))}
        </div>
      )}

      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={'Gráfico: ' + series.map((s) => s.name).join(', ')}
        preserveAspectRatio="none"
        style={{ touchAction: 'pan-y', cursor: 'crosshair' }}
        onMouseMove={(e) => onMove(e.clientX, e.currentTarget.getBoundingClientRect())}
        onTouchMove={(e) => e.touches[0] && onMove(e.touches[0].clientX, e.currentTarget.getBoundingClientRect())}
        onMouseLeave={() => setHover(null)}
        onTouchEnd={() => setHover(null)}
      >
        {[0.25, 0.5, 0.75].map((t) => (
          <line key={t} x1="0" x2={W} y1={H * t} y2={H * t} stroke="#e5e7eb" />
        ))}
        {series.map((s, i) => (
          <g key={s.name}>
            {i === 0 && <path d={path(s.values) + ` L${x(labels.length - 1)} ${H} L${x(0)} ${H} Z`} fill={s.color} fillOpacity=".08" />}
            <path d={path(s.values)} fill="none" stroke={s.color} strokeWidth="2.5" strokeDasharray={s.dash ? '6 5' : undefined} strokeLinejoin="round" />
          </g>
        ))}
        {hover !== null && labels[hover] && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={P} y2={H - P} stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="3 3" />
            {series.map((s) => (
              <circle key={s.name} cx={x(hover)} cy={y(s.values[hover] ?? 0)} r="4.5" fill={s.color} stroke="#fff" strokeWidth="2" />
            ))}
          </g>
        )}
      </svg>

      <div className="axis">
        <span>{labels[0]}</span>
        <span>{labels[Math.floor(labels.length / 2)]}</span>
        <span>{labels[labels.length - 1]}</span>
      </div>
    </div>
  )
}
