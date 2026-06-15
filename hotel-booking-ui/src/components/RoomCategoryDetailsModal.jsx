import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  ArrowRight,
  Bed,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  MapPin,
  Ruler,
  Sparkles,
  Users,
  X,
} from 'lucide-react'

function RoomCategoryDetailsModal({ open, category, hotelName, onClose, onSelectRoom }) {
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const images = category?.images || []

  useEffect(() => {
    if (open) setActiveImageIndex(0)
  }, [open, category?.id])

  useEffect(() => {
    if (!open) return undefined

    const handleEscape = (event) => {
      if (event.key === 'Escape') onClose()
    }

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleEscape)

    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleEscape)
    }
  }, [open, onClose])

  if (!open || !category) return null

  const activeImage = images[activeImageIndex]
  const fallbackImage = activeImage?.imageUrl || `https://picsum.photos/seed/${category.id}/1200/800`
  const currentAvailableRooms = Number(category.availableRooms ?? category.totalRooms ?? 0)
  const amenities = category.amenities || []

  const handlePrev = () => {
    if (images.length <= 1) return
    setActiveImageIndex((current) => (current - 1 + images.length) % images.length)
  }

  const handleNext = () => {
    if (images.length <= 1) return
    setActiveImageIndex((current) => (current + 1) % images.length)
  }

  const handleSelectRoom = () => {
    onSelectRoom(category)
    onClose()
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[1200] flex items-center justify-center p-3 sm:p-4"
      style={{ background: 'rgba(2, 6, 23, 0.72)', backdropFilter: 'blur(14px)' }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        className="w-full max-w-[80rem] h-[89vh] overflow-hidden rounded-[1.35rem] border shadow-2xl"
        style={{
          background: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
          boxShadow: 'var(--shadow-2xl)',
        }}
      >
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b" style={{ borderColor: 'var(--color-border)' }}>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] truncate" style={{ color: 'var(--color-text-light)' }}>
              {hotelName || 'Room category'}
            </p>
            <h2 className="text-lg sm:text-2xl font-heading font-bold mt-1 truncate" style={{ color: 'var(--color-text-primary)' }}>
              {category.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full flex items-center justify-center border transition-colors cursor-pointer hover:bg-[var(--color-bg)]"
            style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-secondary)', background: 'var(--color-bg)' }}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="grid h-[calc(89vh-64px)] min-h-0 grid-cols-1 xl:grid-cols-[1.28fr_0.92fr]">
          <div className="min-h-0 p-4 sm:p-5 border-b xl:border-b-0 xl:border-r" style={{ borderColor: 'var(--color-border)' }}>
            <div className="relative aspect-[16/7] w-full rounded-[1.15rem] overflow-hidden bg-slate-100">
              <img
                src={fallbackImage}
                alt={category.name}
                className="h-full w-full object-cover cursor-pointer"
                onError={(event) => {
                  event.currentTarget.src = `https://picsum.photos/seed/${category.id}/1200/800`
                }}
              />

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrev}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-2xl flex items-center justify-center border transition-all hover:scale-105 cursor-pointer"
                    style={{ background: 'rgba(255,255,255,0.94)', borderColor: 'rgba(255,255,255,0.4)' }}
                    aria-label="Previous image"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-2xl flex items-center justify-center border transition-all hover:scale-105 cursor-pointer"
                    style={{ background: 'rgba(255,255,255,0.94)', borderColor: 'rgba(255,255,255,0.4)' }}
                    aria-label="Next image"
                  >
                    <ChevronRight size={18} />
                  </button>
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 rounded-full px-3 py-1.5 bg-black/35 backdrop-blur-md">
                    {images.map((_, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => setActiveImageIndex(index)}
                        className="w-2.5 h-2.5 rounded-full transition-all cursor-pointer"
                        style={{
                          background: activeImageIndex === index ? 'white' : 'rgba(255,255,255,0.35)',
                          transform: activeImageIndex === index ? 'scale(1.1)' : 'scale(1)',
                        }}
                        aria-label={`View room image ${index + 1}`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            {images.length > 1 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {images.slice(0, 4).map((image, index) => (
                  <button
                    key={image.id || image.publicId || index}
                    type="button"
                    onClick={() => setActiveImageIndex(index)}
                    className="flex-shrink-0 w-16 h-16 sm:w-[4.75rem] sm:h-[4.75rem] rounded-2xl overflow-hidden border transition-all cursor-pointer"
                    style={{
                      borderColor: activeImageIndex === index ? 'var(--color-gold)' : 'var(--color-border)',
                      boxShadow: activeImageIndex === index ? 'var(--shadow-md)' : 'none',
                    }}
                    aria-label={`Select room image ${index + 1}`}
                  >
                    <img src={image.imageUrl} alt={`${category.name} ${index + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
                {images.length > 4 && (
                  <div
                    className="flex-shrink-0 w-16 h-16 sm:w-[4.75rem] sm:h-[4.75rem] rounded-2xl border flex items-center justify-center text-xs font-bold"
                    style={{ background: 'var(--color-bg)', borderColor: 'var(--color-border)', color: 'var(--color-text-secondary)' }}
                  >
                    +{images.length - 4}
                  </div>
                )}
              </div>
            )}

            <div className="mt-3">
              <p className="text-sm leading-6 line-clamp-2" style={{ color: 'var(--color-text-secondary)' }}>
                {category.description || 'This room category is designed for travelers who want a polished stay with modern comforts, convenient layout, and a strong balance of value and experience.'}
              </p>
            </div>

            <div className="mt-3 grid grid-cols-2 lg:grid-cols-4 gap-2.5">
              <StatCard icon={<Users size={15} />} label="Capacity" value={`${category.capacity} guests`} />
              <StatCard icon={<Bed size={15} />} label="Bed type" value={category.bedType || 'Not specified'} />
              <StatCard icon={<Ruler size={15} />} label="Room size" value={category.roomSizeSqFt ? `${category.roomSizeSqFt} sq ft` : 'Not specified'} />
              <StatCard icon={<MapPin size={15} />} label="View" value={category.viewType || 'Not specified'} />
            </div>

            <div className="mt-3 rounded-[1.15rem] border p-2.5 sm:p-3" style={{ background: 'var(--color-bg)', borderColor: 'var(--color-border)' }}>
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.24em]" style={{ color: 'var(--color-text-light)' }}>
                    Price per night
                  </p>
                  <div className="flex items-end gap-2 mt-1">
                    <span className="text-[1.7rem] leading-none font-bold" style={{ color: 'var(--color-primary)' }}>
                      ₹{Number(category.pricePerNight || 0).toLocaleString('en-IN')}
                    </span>
                    <span className="text-sm font-medium pb-1" style={{ color: 'var(--color-text-muted)' }}>
                      / night
                    </span>
                  </div>
                </div>

                <div
                  className="min-w-[8rem] rounded-2xl px-3 py-2 border text-left"
                  style={{ background: 'rgba(184, 149, 42, 0.08)', borderColor: 'rgba(184, 149, 42, 0.18)' }}
                >
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] leading-none" style={{ color: 'var(--color-text-light)' }}>
                    Current availability
                  </p>
                  <p className="text-lg font-bold mt-1 leading-none" style={{ color: 'var(--color-gold)' }}>
                    {currentAvailableRooms}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="min-h-0 p-4 sm:p-5 overflow-hidden bg-[linear-gradient(180deg,rgba(248,250,252,0.9),rgba(255,255,255,1))]">
            <div className="rounded-[1.15rem] border p-4" style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)' }}>
              <div className="flex items-center gap-2 mb-3">
                <Sparkles size={16} style={{ color: 'var(--color-gold)' }} />
                <h3 className="text-lg font-bold" style={{ color: 'var(--color-text-primary)' }}>
                  Amenities
                </h3>
              </div>

              {amenities.length > 0 ? (
                <div className="grid grid-cols-1 gap-2">
                  {amenities.map((amenity) => (
                    <div
                      key={amenity}
                      className="flex items-center gap-3 rounded-2xl border px-3 py-2.5"
                      style={{ background: 'var(--color-bg)', borderColor: 'var(--color-border-subtle)' }}
                    >
                      <CheckCircle2 size={15} style={{ color: 'var(--color-gold)' }} />
                      <span className="text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                        {amenity}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed p-4 text-sm" style={{ color: 'var(--color-text-light)' }}>
                  No amenities were added for this room category yet.
                </div>
              )}
            </div>

            <div className="mt-3 rounded-[1.15rem] border p-4" style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)' }}>
              <div className="flex items-center gap-2 mb-3">
                <CircleDot size={16} style={{ color: 'var(--color-gold)' }} />
                <h3 className="text-lg font-bold" style={{ color: 'var(--color-text-primary)' }}>
                  Room summary
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-2 text-sm">
                <SummaryChip label="Category" value={category.name} />
                <SummaryChip label="Capacity" value={`${category.capacity} guests`} />
                <SummaryChip label="Total rooms" value={String(category.totalRooms ?? 0)} />
                <SummaryChip label="Available now" value={String(currentAvailableRooms)} />
                <SummaryChip label="Bed type" value={category.bedType || 'Not specified'} />
                <SummaryChip label="View type" value={category.viewType || 'Not specified'} />
                <SummaryChip label="Room size" value={category.roomSizeSqFt ? `${category.roomSizeSqFt} sq ft` : 'Not specified'} />
              </div>
            </div>

            <button
              type="button"
              onClick={handleSelectRoom}
              className="mt-2.5 w-full rounded-2xl px-5 py-3 text-sm font-semibold flex items-center justify-center gap-2 transition-transform hover:-translate-y-0.5 cursor-pointer"
              style={{ background: 'var(--color-primary)', color: 'white', boxShadow: 'var(--shadow-md)' }}
            >
              Select this room and continue booking
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  )
}

function StatCard({ icon, label, value }) {
  return (
    <div className="rounded-[1.05rem] border p-2.5 sm:p-3" style={{ background: 'var(--color-bg)', borderColor: 'var(--color-border-subtle)' }}>
      <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em]" style={{ color: 'var(--color-text-light)' }}>
        <span style={{ color: 'var(--color-gold)' }}>{icon}</span>
        {label}
      </div>
      <p className="mt-1.5 text-sm font-semibold leading-snug" style={{ color: 'var(--color-text-primary)' }}>
        {value}
      </p>
    </div>
  )
}

function SummaryChip({ label, value }) {
  return (
    <div className="rounded-2xl border px-3 py-2.5" style={{ background: 'var(--color-bg)', borderColor: 'var(--color-border-subtle)' }}>
      <div className="text-[10px] font-bold uppercase tracking-[0.16em] leading-none" style={{ color: 'var(--color-text-light)' }}>
        {label}
      </div>
      <div className="mt-1 text-sm font-semibold leading-snug" style={{ color: 'var(--color-text-primary)' }}>
        {value}
      </div>
    </div>
  )
}

export default RoomCategoryDetailsModal
