'use client'

import { useI18n } from '../../lib/i18n'

export default function MakeModelSearch({ value, onChange, onSearch }: {
  value: string
  onChange: (value: string) => void
  onSearch: () => void
}) {
  const { t } = useI18n()
  const label = `${t('Marka')} / ${t('Modelis')}`
  return <form data-make-model-search="true" role="search" aria-label={label}
    onSubmit={event => {
      event.preventDefault()
      event.currentTarget.querySelector('input')?.blur()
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
    <input type="search" value={value} onChange={event => onChange(event.target.value)}
      placeholder={label} aria-label={label} enterKeyHint="search" autoComplete="off" />
    <button type="submit" aria-label={label} title={label}><span aria-hidden="true">🔍</span></button>
  </form>
}
