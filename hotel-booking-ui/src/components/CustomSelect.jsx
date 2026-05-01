import { useState, useEffect, useRef } from 'react'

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
    <div className="relative min-w-[160px]" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full text-left px-6 py-3.5 rounded-2xl glass border border-white/40 text-gray-800 font-semibold shadow-sm hover:bg-white/60 transition-all flex items-center justify-between group"
      >
        <span>{selectedOption ? selectedOption.label : placeholder}</span>
        <span className={`transition-transform duration-300 ${isOpen ? 'rotate-180' : ''} text-gray-400 group-hover:text-indigo-600`}>
          ▼
        </span>
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-3 z-50 glass-dark border border-white/10 rounded-3xl overflow-hidden shadow-2xl animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="py-2">
            {options.map((opt) => (
              <div
                key={opt.value}
                onClick={() => {
                  onChange(opt.value)
                  setIsOpen(false)
                }}
                className={`px-6 py-3 text-sm cursor-pointer transition-colors ${
                  value === opt.value 
                    ? 'bg-indigo-600 text-white font-bold' 
                    : 'text-gray-300 hover:bg-white/10'
                }`}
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
