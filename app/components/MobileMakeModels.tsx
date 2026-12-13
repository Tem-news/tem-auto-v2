'use client'

import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useI18n } from '../../lib/i18n'

export default function MobileMakeModels({ make, count, models, onClose, onSelect }: {
  make: string
  count: number
  models: { model: string; count: number }[]
  onClose: () => void
  onSelect: (model: string) => void
}) {
  const { t } = useI18n()
  const dialog = useRef<HTMLDialogElement>(null)
  const armed = useRef(false)
  const finishing = useRef(false)
  const selection = useRef<string | null>(null)
  const callbacks = useRef({ onClose, onSelect })
  callbacks.current = { onClose, onSelect }

  const finish = (model: string | null = null) => {
    if (finishing.current) return
    finishing.current = true
    selection.current = model
    if (armed.current) window.history.back()
    else if (model === null) callbacks.current.onClose()
    else callbacks.current.onSelect(model)
  }

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    window.history.pushState(
      { ...window.history.state, temAutoMobileModels: true },
      '', window.location.href,
    )
    armed.current = true
    finishing.current = false
    document.body.style.overflow = 'hidden'
    dialog.current?.showModal()
    const onBack = () => {
      if (!armed.current || window.history.state?.temAutoMobileModels) return
      armed.current = false
      if (selection.current === null) callbacks.current.onClose()
      else callbacks.current.onSelect(selection.current)
    }
    const onResize = () => {
      if (window.matchMedia('(min-width: 768px)').matches) finish()
    }
    window.addEventListener('popstate', onBack)
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('popstate', onBack)
      window.removeEventListener('resize', onResize)
      document.body.style.overflow = previousOverflow
    }
  }, [])

  return createPortal(
    <dialog ref={dialog} data-mobile-make-models="true" aria-label={make}
      onCancel={event => { event.preventDefault(); finish() }}
      onClose={() => { if (armed.current) finish() }}
      style={{
        width: 'calc(100% - 24px)', maxWidth: 480, maxHeight: 'calc(100dvh - 40px)',
        boxSizing: 'border-box', padding: 0, border: '1px solid #94a3b8',
        borderRadius: 12, background: '#ffffff', color: '#1f2937',
        boxShadow: '0 12px 40px #0005', overflow: 'hidden',
      }}>
      <style>{`
        [data-mobile-make-models='true']::backdrop { background:#02061788; }
        [data-mobile-make-models='true'] button { font:inherit; cursor:pointer; color:inherit; }
        [data-mobile-make-models='true'] [data-mobile-model-option='true'] { display:flex; align-items:center; justify-content:space-between; gap:12px; width:100%; min-height:44px; padding:10px 14px; border:0; border-bottom:1px solid #94a3b833; background:transparent; font-size:15px; text-align:left; }
        [data-mobile-make-models='true'] [data-mobile-model-option='true']:active { background:#e0f2fe; }
        html[data-temauto-theme='night'] [data-mobile-make-models='true'] { background:#0f172a!important; color:#e2e8f0!important; border-color:#475569!important; }
        html[data-temauto-theme='night'] [data-mobile-make-models='true'] [data-mobile-model-option='true']:active { background:#164e63; }
      `}</style>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 8, borderBottom: '1px solid #94a3b866', background: '#38bdf818' }}>
        <button type="button" autoFocus onClick={() => finish('')}
          style={{ flex: 1, minHeight: 44, padding: '8px 10px', textAlign: 'left', fontWeight: 700, border: 0, borderRadius: 6, background: 'transparent' }}>
          {make} <span style={{ fontWeight: 400, opacity: .7 }}>({count})</span>
        </button>
        <button type="button" aria-label={t('Aizvērt')} onClick={() => finish()}
          style={{ flex: '0 0 40px', height: 40, padding: 0, border: '1px solid #94a3b8', borderRadius: 7, background: 'transparent', fontSize: 26 }}>×</button>
      </div>
      <div style={{ maxHeight: 'calc(100dvh - 118px)', overflowY: 'auto', overscrollBehavior: 'contain' }}>
        {models.map(({ model, count: modelCount }) => (
          <button type="button" data-mobile-model-option="true" key={model} onClick={() => finish(model)}>
            <span>{model}</span><span style={{ opacity: .7, fontSize: 13 }}>({modelCount})</span>
          </button>
        ))}
      </div>
    </dialog>, document.body,
  )
}
