'use client'

import { useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { getMakeModelSuggestions } from '../../lib/makeModelSuggestions'
import { useI18n } from '../../lib/i18n'

export default function MakeModelSearch({ value, listings, onChange, onSearch }: {
  value: string
  listings: { make?: string; model?: string }[]
  onChange: (value: string) => void
  onSearch: (query?: string) => void
}) {
  const { t } = useI18n()
  const label = `${t('Marka')} / ${t('Modelis')}`
  const form = useRef<HTMLFormElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const listId = useId()
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const [position, setPosition] = useState<{ left: number; top: number; width: number; height: number } | null>(null)
  const suggestions = useMemo(() => getMakeModelSuggestions(listings, value), [listings, value])
  const choose = (query: string) => {
    setOpen(false)
    setActive(-1)
    onChange(query)
    input.current?.blur()
    onSearch(query)
  }

  useLayoutEffect(() => {
    if (!open || !suggestions.length) {
      setPosition(null)
      return
    }
    const viewport = window.visualViewport
    const measure = () => {
      if (!form.current) return
      const rect = form.current.getBoundingClientRect()
      const top = viewport?.offsetTop ?? 0
      const bottom = top + (viewport?.height ?? window.innerHeight)
      const above = Math.max(0, rect.top - top - 8)
      const below = Math.max(0, bottom - rect.bottom - 8)
      const desired = Math.min(242, suggestions.length * 44 + 2)
      const showBelow = below >= desired || below >= above
      const height = Math.min(desired, showBelow ? below : above)
      setPosition({ left: rect.left, top: showBelow ? rect.bottom + 4 : rect.top - height - 4, width: rect.width, height })
    }
    const close = () => setOpen(false)
    measure()
    window.addEventListener('scroll', measure, true)
    window.addEventListener('resize', measure)
    window.addEventListener('popstate', close)
    viewport?.addEventListener('resize', measure)
    viewport?.addEventListener('scroll', measure)
    return () => {
      window.removeEventListener('scroll', measure, true)
      window.removeEventListener('resize', measure)
      window.removeEventListener('popstate', close)
      viewport?.removeEventListener('resize', measure)
      viewport?.removeEventListener('scroll', measure)
    }
  }, [open, suggestions])
  return <><form ref={form} data-make-model-search="true" role="search" aria-label={label}
    onSubmit={event => {
      event.preventDefault()
      setOpen(false)
      input.current?.blur()
      onSearch()
    }}
    style={{ display: 'flex', alignItems: 'stretch', margin: '10px 0 6px', border: '1px solid #cbd5e1', borderRadius: 7, background: '#ffffff', overflow: 'hidden' }}>
    <style>{`
      [data-make-model-search='true'] input { min-width:0; width:100%; flex:1; padding:9px 10px; border:0; border-radius:0; background:transparent; color:#1f2937; font:inherit; font-size:16px; }
      [data-make-model-search='true'] input::placeholder { color:#64748b; opacity:1; }
      [data-make-model-search='true'] button { flex:0 0 40px; padding:0; border:0; border-left:1px solid #cbd5e1; background:#e0f2fe; color:#0369a1; font-size:18px; cursor:pointer; }
      @media(min-width:768px) {
        html[data-temauto-desktop-theme='night'] [data-make-model-search='true'] { background:#1e293b!important; border-color:#475569!important; }
        html[data-temauto-desktop-theme='night'] [data-make-model-search='true'] input { color:#f1f5f9; }
        html[data-temauto-desktop-theme='night'] [data-make-model-search='true'] input::placeholder { color:#94a3b8; }
        html[data-temauto-desktop-theme='night'] [data-make-model-search='true'] button { background:#164e63; color:#a5f3fc; border-color:#475569; }
      }
      @media(max-width:767px) {
        html[data-temauto-theme='night'] [data-make-model-search='true'] { background:#1e293b!important; border-color:#475569!important; }
        html[data-temauto-theme='night'] [data-make-model-search='true'] input { color:#f1f5f9; }
        html[data-temauto-theme='night'] [data-make-model-search='true'] input::placeholder { color:#94a3b8; }
        html[data-temauto-theme='night'] [data-make-model-search='true'] button { background:#164e63; color:#a5f3fc; border-color:#475569; }
      }
    `}</style>
    <input ref={input} type="search" value={value}
      onChange={event => { onChange(event.target.value); setOpen(true); setActive(-1) }}
      onFocus={() => setOpen(true)} onBlur={() => setOpen(false)}
      role="combobox" aria-autocomplete="list" aria-expanded={open && suggestions.length > 0}
      aria-controls={open && suggestions.length > 0 ? listId : undefined}
      aria-activedescendant={open && active >= 0 ? `${listId}-${active}` : undefined}
      onKeyDown={event => {
        if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && suggestions.length) {
          event.preventDefault()
          setOpen(true)
          setActive(index => event.key === 'ArrowDown' ? (index + 1) % suggestions.length : (index <= 0 ? suggestions.length : index) - 1)
        } else if (event.key === 'Escape' && open) {
          event.preventDefault()
          event.stopPropagation()
          setOpen(false)
          setActive(-1)
        } else if (event.key === 'Enter' && open && active >= 0 && suggestions[active]) {
          event.preventDefault()
          choose(suggestions[active].value)
        }
      }}
      placeholder={label} aria-label={label} enterKeyHint="search" autoComplete="off" />
    <button type="submit" aria-label={label} title={label}><span aria-hidden="true">🔍</span></button>
  </form>
  {open && suggestions.length > 0 && position && position.height > 0 && createPortal(
    <div id={listId} role="listbox" aria-label={label} data-make-model-suggestions="true"
      style={{ position: 'fixed', left: position.left, top: position.top, width: position.width, maxHeight: position.height, overflowY: 'auto', overscrollBehavior: 'contain', touchAction: 'pan-y', zIndex: 4000, boxSizing: 'border-box', border: '1px solid #94a3b8', borderRadius: 7, background: '#ffffff', color: '#1f2937', boxShadow: '0 6px 20px #0003' }}>
      <style>{`
        [data-make-model-suggestions='true'] button { display:flex; align-items:center; justify-content:space-between; gap:8px; width:100%; min-height:44px; padding:8px 10px; box-sizing:border-box; border:0; border-bottom:1px solid #94a3b833; background:transparent; color:inherit; font:inherit; font-size:14px; text-align:left; cursor:pointer; }
        [data-make-model-suggestions='true'] button:hover,
        [data-make-model-suggestions='true'] button[aria-selected='true'] { background:#e0f2fe; color:#0369a1; }
        [data-make-model-suggestions='true'] button span:last-child { flex-shrink:0; font-size:11px; opacity:.65; }
        @media(min-width:768px) {
          html[data-temauto-desktop-theme='night'] [data-make-model-suggestions='true'] { background:#1e293b!important; color:#f1f5f9!important; border-color:#475569!important; }
          html[data-temauto-desktop-theme='night'] [data-make-model-suggestions='true'] button:hover,
          html[data-temauto-desktop-theme='night'] [data-make-model-suggestions='true'] button[aria-selected='true'] { background:#164e63; color:#a5f3fc; }
        }
        @media(max-width:767px) {
          html[data-temauto-theme='night'] [data-make-model-suggestions='true'] { background:#1e293b!important; color:#f1f5f9!important; border-color:#475569!important; }
          html[data-temauto-theme='night'] [data-make-model-suggestions='true'] button:hover,
          html[data-temauto-theme='night'] [data-make-model-suggestions='true'] button[aria-selected='true'] { background:#164e63; color:#a5f3fc; }
        }
      `}</style>
      {suggestions.map((option, index) => (
        <button id={`${listId}-${index}`} role="option" aria-selected={active === index} type="button" key={`${option.kind}:${option.value}`}
          onPointerDown={event => event.preventDefault()} onClick={() => choose(option.value)}>
          <span>{option.value}</span><span>{t(option.kind === 'make' ? 'Marka' : 'Modelis')}</span>
        </button>
      ))}
    </div>, document.body,
  )}
  </>
}
