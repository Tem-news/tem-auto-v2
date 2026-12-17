'use client'

import { cloneElement, useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactElement } from 'react'
import { createPortal } from 'react-dom'

type Model = { model: string; count: number }

export default function DesktopMakeModels({ make, models, onSelect, children }: {
  make: string
  models: Model[]
  onSelect: (model: string) => void
  children: ReactElement<ButtonHTMLAttributes<HTMLButtonElement>>
}) {
  const [position, setPosition] = useState<{ left: number; top: number } | null>(null)
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const panel = useRef<HTMLDivElement>(null)
  const cancelClose = () => {
    if (closeTimer.current !== null) clearTimeout(closeTimer.current)
    closeTimer.current = null
  }
  const close = () => {
    cancelClose()
    setPosition(null)
  }
  const scheduleClose = () => {
    cancelClose()
    closeTimer.current = setTimeout(() => setPosition(null), 180)
  }

  useEffect(() => () => {
    if (closeTimer.current !== null) clearTimeout(closeTimer.current)
  }, [])

  useEffect(() => {
    if (!position) return
    const onScroll = (event: Event) => {
      if (event.target instanceof Node && panel.current?.contains(event.target)) return
      setPosition(null)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPosition(null)
    }
    const onResize = () => setPosition(null)
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', onResize)
    window.addEventListener('popstate', onResize)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('popstate', onResize)
      window.removeEventListener('keydown', onKey)
    }
  }, [position])

  return <>
    {cloneElement(children, {
      onMouseEnter: event => {
        if (!models.length || !window.matchMedia('(min-width: 768px) and (hover: hover)').matches) return
        cancelClose()
        const rect = event.currentTarget.getBoundingClientRect()
        setPosition({
          left: Math.min(rect.right + 4, window.innerWidth - 252),
          top: Math.max(12, Math.min(rect.top, window.innerHeight - Math.min(336, window.innerHeight - 24))),
        })
      },
      onMouseLeave: scheduleClose,
    })}
    {position && createPortal(
      <div ref={panel} data-desktop-make-models="true" aria-label={make}
        onMouseEnter={cancelClose} onMouseLeave={scheduleClose}
        style={{
          position: 'fixed', left: position.left, top: position.top, zIndex: 1100,
          width: 240, maxWidth: 'calc(100vw - 24px)', maxHeight: 'min(336px, calc(100dvh - 24px))',
          overflowY: 'auto', overscrollBehavior: 'contain', boxSizing: 'border-box',
          padding: 6, border: '1px solid #cbd5e1', borderRadius: 8,
          background: '#ffffff', color: '#1f2937', boxShadow: '0 8px 24px #0003',
        }}>
        <style>{`
          [data-desktop-make-models='true'] button { display:flex; align-items:center; justify-content:space-between; gap:12px; width:100%; padding:7px 8px; border:0; border-radius:4px; background:transparent; color:inherit; font:inherit; font-size:13px; text-align:left; cursor:pointer; }
          [data-desktop-make-models='true'] button:hover,
          [data-desktop-make-models='true'] button:focus-visible { background:#e0f2fe; color:#0369a1; }
          [data-desktop-make-models='true'] button span:last-child { opacity:.7; font-size:12px; }
          html[data-temauto-desktop-theme='night'] [data-desktop-make-models='true'] { background:#0f172a!important; color:#e2e8f0!important; border-color:#475569!important; }
          html[data-temauto-desktop-theme='night'] [data-desktop-make-models='true'] button:hover,
          html[data-temauto-desktop-theme='night'] [data-desktop-make-models='true'] button:focus-visible { background:#164e63; color:#a5f3fc; }
          @media(max-width:767px) { [data-desktop-make-models='true'] { display:none; } }
        `}</style>
        <strong style={{ display: 'block', padding: '7px 8px', borderBottom: '1px solid #94a3b855', fontSize: 13 }}>{make}</strong>
        {models.map(({ model, count }) => (
          <button type="button" key={model} onClick={() => { close(); onSelect(model) }}>
            <span>{model}</span><span>({count})</span>
          </button>
        ))}
      </div>, document.body,
    )}
  </>
}
