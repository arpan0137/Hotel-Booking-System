import { useState, useEffect, useRef } from 'react'
import { ChevronDown, Check } from 'lucide-react'

/**
 * FormSelect — styled exactly like the Navbar profile dropdown.
 * Props:
 *  label     – optional label above the trigger
 *  value     – current selected value (must match an option.value)
 *  onChange  – called with the new value (not an event)
 *  options   – [{ value, label }]
 *  zIndex    – override z-index if inside a stacking context (default 9999)
 */
function FormSelect({ label, value, onChange, options, zIndex = 9999 }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  const selected = options.find(o => String(o.value) === String(value))

  useEffect(() => {
    const handler = e => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <div className="relative" ref={ref}>
      {label && (
        <label className="input-label" style={{ display: 'block', marginBottom: '6px' }}>
          {label}
        </label>
      )}

      {/* Trigger */}
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center justify-between cursor-pointer transition-all"
        style={{
          background: 'var(--color-surface)',
          border: `1px solid ${open ? 'var(--color-primary)' : 'var(--color-border)'}`,
          borderRadius: 'var(--radius-lg)',
          padding: '0.6875rem 1rem',
          color: 'var(--color-text-primary)',
          fontSize: '0.9375rem',
          fontWeight: '500',
          boxShadow: open ? '0 0 0 3px rgba(67,56,202,0.12)' : 'var(--shadow-xs)',
          outline: 'none',
          textAlign: 'left',
        }}
      >
        <span>{selected?.label ?? '—'}</span>
        <ChevronDown
          size={15}
          style={{
            color: 'var(--color-text-muted)',
            transition: 'transform 200ms ease',
            transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
            flexShrink: 0,
            marginLeft: '8px',
          }}
        />
      </button>

      {/* Dropdown Panel */}
      {open && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 6px)',
            left: 0,
            right: 0,
            background: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-xl)',
            boxShadow: 'var(--shadow-xl)',
            zIndex,
            overflow: 'hidden',
          }}
        >
          <div style={{ padding: '6px' }}>
            {options.map(opt => {
              const isSelected = String(opt.value) === String(value)
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => { onChange(opt.value); setOpen(false) }}
                  className="w-full flex items-center justify-between cursor-pointer border-none transition-colors text-left"
                  style={{
                    padding: '0.625rem 0.75rem',
                    borderRadius: 'var(--radius-md)',
                    background: isSelected ? 'var(--color-primary)' : 'transparent',
                    color: isSelected ? '#ffffff' : 'var(--color-text-secondary)',
                    fontSize: '0.875rem',
                    fontWeight: isSelected ? '600' : '400',
                  }}
                  onMouseEnter={e => {
                    if (!isSelected) {
                      e.currentTarget.style.background = 'var(--color-bg-alt)'
                      e.currentTarget.style.color = 'var(--color-text-primary)'
                    }
                  }}
                  onMouseLeave={e => {
                    if (!isSelected) {
                      e.currentTarget.style.background = 'transparent'
                      e.currentTarget.style.color = 'var(--color-text-secondary)'
                    }
                  }}
                >
                  <span>{opt.label}</span>
                  {isSelected && <Check size={13} style={{ flexShrink: 0, marginLeft: '6px' }} />}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

export default FormSelect
