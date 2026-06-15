import { useState, useEffect, useRef } from 'react'
import { ChevronDown } from 'lucide-react'

function CustomSelect({ value, onChange, options, placeholder }) {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef(null)

  const selectedOption = options.find(opt => opt.value === value)

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className="relative min-w-[150px]" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full text-left px-4 py-2.5 rounded-xl border text-sm font-semibold transition-all flex items-center justify-between group cursor-pointer"
        style={{
          background: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
          color: 'var(--color-text-secondary)',
          boxShadow: 'var(--shadow-xs)'
        }}
        onMouseEnter={e => {
          e.currentTarget.style.borderColor = 'var(--color-gold)'
        }}
        onMouseLeave={e => {
          if (!isOpen) {
            e.currentTarget.style.borderColor = 'var(--color-border)'
          }
        }}
      >
        <span>{selectedOption ? selectedOption.label : placeholder}</span>
        <ChevronDown 
          size={14} 
          className={`transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
          style={{ color: 'var(--color-text-muted)' }}
        />
      </button>

      {isOpen && (
        <div 
          className="absolute top-full left-0 right-0 mt-2 z-50 rounded-2xl overflow-hidden shadow-xl border animate-in fade-in slide-in-from-top-1 duration-150"
          style={{
            background: 'var(--color-surface)',
            borderColor: 'var(--color-border)'
          }}
        >
          <div className="py-1">
            {options.map((opt) => (
              <div
                key={opt.value}
                onClick={() => {
                  onChange(opt.value)
                  setIsOpen(false)
                }}
                className={`px-4 py-2.5 text-xs font-semibold cursor-pointer transition-colors ${
                  value === opt.value 
                    ? 'font-bold' 
                    : ''
                }`}
                style={
                  value === opt.value
                    ? { background: 'var(--color-primary)', color: '#ffffff' }
                    : { color: 'var(--color-text-secondary)' }
                }
                onMouseEnter={e => {
                  if (value !== opt.value) {
                    e.currentTarget.style.background = 'var(--color-bg-alt)'
                    e.currentTarget.style.color = 'var(--color-text-primary)'
                  }
                }}
                onMouseLeave={e => {
                  if (value !== opt.value) {
                    e.currentTarget.style.background = 'transparent'
                    e.currentTarget.style.color = 'var(--color-text-secondary)'
                  }
                }}
              >
                {opt.label}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default CustomSelect

