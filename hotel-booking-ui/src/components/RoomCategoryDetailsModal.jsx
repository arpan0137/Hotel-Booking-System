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
    if (open) {
      setActiveImageIndex(0)
    }
  }, [open, category?.id])

  useEffect(() => {
    if (!open) return undefined

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        onClose()
      }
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
    setActiveImageIndex((currentImage) => (currentImage - 1 + images.length) % images.length)
  }

  const handleNext = () => {
    if (images.length <= 1) return
    setActiveImageIndex((currentImage) => (currentImage + 1) % images.length)
  }

  const handleSelectRoom = () => {
    onSelectRoom(category)
    onClose()
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[1200] flex items-center justify-center p-4 sm:p-6"
      style={{ background: 'rgba(2, 6, 23, 0.72)', backdropFilter: 'blur(14px)' }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      <div
        className="w-full max-w-6xl max-h-[92vh] overflow-hidden rounded-[2rem] border shadow-2xl"
        style={{
          background: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
          boxShadow: 'var(--shadow-2xl)',
        }}
      >
        <div className="flex items-center justify-between px-5 sm:px-7 py-4 border-b" style={{ borderColor: 'var(--color-border)' }}>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.24em]" style={{ color: 'var(--color-text-light)' }}>
              {hotelName || 'Room category'}
            </p>
            <h2 className="text-xl sm:text-2xl font-heading font-bold mt-1" style={{ color: 'var(--color-text-primary)' }}>
              {category.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full flex items-center justify-center border transition-colors"
            style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-secondary)', background: 'var(--color-bg)' }}
          >
            <X size={18} />
          </button>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[1.4fr_0.9fr] max-h-[calc(92vh-72px)] overflow-y-auto">
          <div className="p-5 sm:p-7 border-b xl:border-b-0 xl:border-r" style={{ borderColor: 'var(--color-border)' }}>
            <div className="relative aspect-[16/10] w-full rounded-[1.75rem] overflow-hidden bg-slate-100">
              <img
                src={fallbackImage}
                alt={category.name}
                className="h-full w-full object-cover"
                onError={(event) => {
                  event.currentTarget.src = `https://picsum.photos/seed/${category.id}/1200/800`
                }}
              />

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrev}
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-2xl flex items-center justify-center border transition-all hover:scale-105"
                    style={{ background: 'rgba(255,255,255,0.94)', borderColor: 'rgba(255,255,255,0.4)' }}
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-2xl flex items-center justify-center border transition-all hover:scale-105"
                    style={{ background: 'rgba(255,255,255,0.94)', borderColor: 'rgba(255,255,255,0.4)' }}
                  >
                    <ChevronRight size={18} />
                  </button>
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 rounded-full px-3 py-2 bg-black/35 backdrop-blur-md">
                    {images.map((_, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => setActiveImageIndex(index)}
                        className="w-2.5 h-2.5 rounded-full transition-all"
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
              <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
                {images.map((image, index) => (
                  <button
                    key={image.id || image.publicId || index}
                    type="button"
                    onClick={() => setActiveImageIndex(index)}
                    className="flex-shrink-0 w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border transition-all"
                    style={{
                      borderColor: activeImageIndex === index ? 'var(--color-gold)' : 'var(--color-border)',
                      boxShadow: activeImageIndex === index ? 'var(--shadow-md)' : 'none',
                    }}
                  >
                    <img src={image.imageUrl} alt={`${category.name} ${index + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            <div className="mt-6">
              <p className="text-sm leading-7" style={{ color: 'var(--color-text-secondary)' }}>
                {category.description || 'This room category is designed for travelers who want a polished stay with modern comforts, convenient layout, and a strong balance of value and experience.'}
              </p>
            </div>

            <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3">
              <StatCard icon={<Users size={16} />} label="Capacity" value={`${category.capacity} guests`} />
              <StatCard icon={<Bed size={16} />} label="Bed type" value={category.bedType || 'Not specified'} />
              <StatCard icon={<Ruler size={16} />} label="Room size" value={category.roomSizeSqFt ? `${category.roomSizeSqFt} sq ft` : 'Not specified'} />
              <StatCard icon={<MapPin size={16} />} label="View" value={category.viewType || 'Not specified'} />
            </div>

            <div className="mt-6 rounded-[1.5rem] border p-4 sm:p-5" style={{ background: 'var(--color-bg)', borderColor: 'var(--color-border)' }}>
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.24em]" style={{ color: 'var(--color-text-light)' }}>
                    Price per night
                  </p>
                  <div className="flex items-end gap-2 mt-1">
                    <span className="text-3xl font-bold" style={{ color: 'var(--color-primary)' }}>
                      ₹{Number(category.pricePerNight || 0).toLocaleString('en-IN')}
                    </span>
                    <span className="text-sm font-medium pb-1" style={{ color: 'var(--color-text-muted)' }}>
                      / night
                    </span>
                  </div>
                </div>
                <div className="rounded-2xl px-4 py-3 border" style={{ background: 'rgba(184, 149, 42, 0.08)', borderColor: 'rgba(184, 149, 42, 0.18)' }}>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: 'var(--color-text-light)' }}>
                    Current availability
                  </p>
                  <p className="text-xl font-bold mt-1" style={{ color: 'var(--color-gold)' }}>
                    {currentAvailableRooms}
                  </p>
                </div>
              </div>
              <p className="text-xs mt-3" style={{ color: 'var(--color-text-light)' }}>
                Availability reflects the current inventory snapshot and may change as dates are selected.
              </p>
            </div>
          </div>

          <div className="p-5 sm:p-7 bg-[linear-gradient(180deg,rgba(248,250,252,0.9),rgba(255,255,255,1))]">
            <div className="rounded-[1.75rem] border p-5 sm:p-6" style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)' }}>
              <div className="flex items-center gap-2 mb-5">
                <Sparkles size={16} style={{ color: 'var(--color-gold)' }} />
                <h3 className="text-lg font-bold" style={{ color: 'var(--color-text-primary)' }}>Amenities</h3>
              </div>

              {amenities.length > 0 ? (
                <div className="grid grid-cols-1 gap-2.5">
                  {amenities.map((amenity) => (
                    <div key={amenity} className="flex items-center gap-3 rounded-2xl border px-4 py-3" style={{ background: 'var(--color-bg)', borderColor: 'var(--color-border-subtle)' }}>
                      <CheckCircle2 size={16} style={{ color: 'var(--color-gold)' }} />
                      <span className="text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>{amenity}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed p-5 text-sm" style={{ color: 'var(--color-text-light)' }}>
                  No amenities were added for this room category yet.
                </div>
              )}
            </div>

            <div className="mt-5 rounded-[1.75rem] border p-5 sm:p-6" style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)' }}>
              <div className="flex items-center gap-2 mb-4">
                <CircleDot size={16} style={{ color: 'var(--color-gold)' }} />
                <h3 className="text-lg font-bold" style={{ color: 'var(--color-text-primary)' }}>Room summary</h3>
              </div>

              <div className="space-y-3 text-sm">
                <InfoRow label="Category" value={category.name} />
                <InfoRow label="Capacity" value={`${category.capacity} guests`} />
                <InfoRow label="Total rooms" value={String(category.totalRooms ?? 0)} />
                <InfoRow label="Available now" value={String(currentAvailableRooms)} />
                <InfoRow label="Bed type" value={category.bedType || 'Not specified'} />
                <InfoRow label="View type" value={category.viewType || 'Not specified'} />
                <InfoRow label="Room size" value={category.roomSizeSqFt ? `${category.roomSizeSqFt} sq ft` : 'Not specified'} />
              </div>
            </div>

            <button
              type="button"
              onClick={handleSelectRoom}
              className="mt-5 w-full rounded-2xl px-5 py-4 text-sm font-semibold flex items-center justify-center gap-2 transition-transform hover:-translate-y-0.5"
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
    <div className="rounded-[1.25rem] border p-3 sm:p-4" style={{ background: 'var(--color-bg)', borderColor: 'var(--color-border-subtle)' }}>
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em]" style={{ color: 'var(--color-text-light)' }}>
        <span style={{ color: 'var(--color-gold)' }}>{icon}</span>
        {label}
      </div>
      <p className="mt-2 text-sm font-semibold leading-snug" style={{ color: 'var(--color-text-primary)' }}>
        {value}
      </p>
    </div>
  )
}

function InfoRow({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-2xl border px-4 py-3" style={{ background: 'var(--color-bg)', borderColor: 'var(--color-border-subtle)' }}>
      <span className="text-xs font-bold uppercase tracking-[0.18em]" style={{ color: 'var(--color-text-light)' }}>
        {label}
      </span>
      <span className="text-sm font-semibold text-right" style={{ color: 'var(--color-text-primary)' }}>
        {value}
      </span>
    </div>
  )
}

export default RoomCategoryDetailsModal
