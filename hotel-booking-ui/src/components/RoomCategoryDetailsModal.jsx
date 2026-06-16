import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  ArrowRight,
  Bed,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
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
    const handleEscape = (e) => { if (e.key === 'Escape') onClose() }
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
    setActiveImageIndex((c) => (c - 1 + images.length) % images.length)
  }
  const handleNext = () => {
    if (images.length <= 1) return
    setActiveImageIndex((c) => (c + 1) % images.length)
  }
  const handleSelectRoom = () => { onSelectRoom(category); onClose() }

  return createPortal(
    <div
      className="fixed inset-0 z-[1200] flex items-center justify-center p-3 sm:p-4"
      style={{ background: 'rgba(2, 6, 23, 0.72)', backdropFilter: 'blur(14px)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div
        className="w-full max-w-[80rem] max-h-[94vh] overflow-hidden rounded-[1.35rem] border shadow-2xl flex flex-col"
        style={{
          background: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
          boxShadow: 'var(--shadow-2xl)',
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b shrink-0" style={{ borderColor: 'var(--color-border)' }}>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] truncate" style={{ color: 'var(--color-text-light)' }}>
              {hotelName || 'Room category'}
            </p>
            <h2 className="text-lg sm:text-xl font-heading font-bold mt-0.5 truncate" style={{ color: 'var(--color-text-primary)' }}>
              {category.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center border transition-colors cursor-pointer shrink-0"
            style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-secondary)', background: 'var(--color-bg)' }}
            aria-label="Close modal"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="grid flex-1 min-h-0 grid-cols-1 xl:grid-cols-[1.3fr_0.9fr]">

          {/* Left — image + details */}
          <div className="overflow-y-auto min-h-0 p-4 sm:p-5 border-b xl:border-b-0 xl:border-r" style={{ borderColor: 'var(--color-border)' }}>

            {/* Image */}
            <div className="relative w-full rounded-[1.15rem] overflow-hidden bg-slate-100" style={{ aspectRatio: '16/8' }}>
              <img
                src={fallbackImage}
                alt={category.name}
                className="h-full w-full object-cover"
                onError={(e) => { e.currentTarget.src = `https://picsum.photos/seed/${category.id}/1200/800` }}
              />
              {images.length > 1 && (
                <>
                  <button type="button" onClick={handlePrev}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-2xl flex items-center justify-center border transition-all hover:scale-105 cursor-pointer"
                    style={{ background: 'rgba(255,255,255,0.94)', borderColor: 'rgba(255,255,255,0.4)' }}
                    aria-label="Previous image"
                  ><ChevronLeft size={16} /></button>
                  <button type="button" onClick={handleNext}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-2xl flex items-center justify-center border transition-all hover:scale-105 cursor-pointer"
                    style={{ background: 'rgba(255,255,255,0.94)', borderColor: 'rgba(255,255,255,0.4)' }}
                    aria-label="Next image"
                  ><ChevronRight size={16} /></button>
                  <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex gap-1.5 rounded-full px-3 py-1.5 bg-black/35 backdrop-blur-md">
                    {images.map((_, i) => (
                      <button key={i} type="button" onClick={() => setActiveImageIndex(i)}
                        className="w-2 h-2 rounded-full transition-all cursor-pointer"
                        style={{ background: activeImageIndex === i ? 'white' : 'rgba(255,255,255,0.35)', transform: activeImageIndex === i ? 'scale(1.2)' : 'scale(1)' }}
                        aria-label={`View image ${i + 1}`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="mt-2.5 flex flex-wrap gap-2">
                {images.slice(0, 4).map((img, i) => (
                  <button key={img.id || img.publicId || i} type="button" onClick={() => setActiveImageIndex(i)}
                    className="shrink-0 w-14 h-14 rounded-xl overflow-hidden border transition-all cursor-pointer"
                    style={{ borderColor: activeImageIndex === i ? 'var(--color-gold)' : 'var(--color-border)', boxShadow: activeImageIndex === i ? 'var(--shadow-md)' : 'none' }}
                    aria-label={`Image ${i + 1}`}
                  >
                    <img src={img.imageUrl} alt={`${category.name} ${i + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
                {images.length > 4 && (
                  <div className="shrink-0 w-14 h-14 rounded-xl border flex items-center justify-center text-xs font-bold"
                    style={{ background: 'var(--color-bg)', borderColor: 'var(--color-border)', color: 'var(--color-text-secondary)' }}>
                    +{images.length - 4}
                  </div>
                )}
              </div>
            )}

            {/* Description */}
            <p className="mt-3 text-sm leading-6 line-clamp-2" style={{ color: 'var(--color-text-secondary)' }}>
              {category.description || 'This room category is designed for travelers who want a polished stay with modern comforts, convenient layout, and a strong balance of value and experience.'}
            </p>

            {/* Stat Cards */}
            <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
              <StatCard icon={<Users size={14} />}  label="Capacity" value={`${category.capacity} guests`} />
              <StatCard icon={<Bed size={14} />}    label="Bed type" value={category.bedType || 'Not specified'} />
              <StatCard icon={<Ruler size={14} />}  label="Room size" value={category.roomSizeSqFt ? `${category.roomSizeSqFt} sq ft` : 'Not specified'} />
              <StatCard icon={<MapPin size={14} />} label="View" value={category.viewType || 'Not specified'} />
            </div>

            {/* Price + Availability */}
            <div className="mt-3 rounded-[1.15rem] border p-3" style={{ background: 'var(--color-bg)', borderColor: 'var(--color-border)' }}>
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.24em]" style={{ color: 'var(--color-text-light)' }}>
                    Price per night
                  </p>
                  <div className="flex items-end gap-1.5 mt-0.5">
                    <span className="text-[1.6rem] leading-none font-bold" style={{ color: 'var(--color-primary)' }}>
                      ₹{Number(category.pricePerNight || 0).toLocaleString('en-IN')}
                    </span>
                    <span className="text-sm font-medium pb-0.5" style={{ color: 'var(--color-text-muted)' }}>/night</span>
                  </div>
                </div>
                <div className="shrink-0 rounded-2xl px-3 py-2 border"
                  style={{ background: 'rgba(184,149,42,0.08)', borderColor: 'rgba(184,149,42,0.18)' }}>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] leading-none" style={{ color: 'var(--color-text-light)' }}>
                    Available
                  </p>
                  <p className="text-lg font-bold mt-1 leading-none" style={{ color: 'var(--color-gold)' }}>
                    {currentAvailableRooms} rooms
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right — amenities + CTA */}
          <div className="flex flex-col min-h-0 p-4 sm:p-5" style={{ background: 'linear-gradient(180deg,rgba(248,250,252,0.9),rgba(255,255,255,1))' }}>

            {/* Amenities */}
            <div className="flex-1 overflow-y-auto min-h-0 rounded-[1.15rem] border p-4" style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)' }}>
              <div className="flex items-center gap-2 mb-3">
                <Sparkles size={15} style={{ color: 'var(--color-gold)' }} />
                <h3 className="text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>Amenities</h3>
              </div>
              {amenities.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2 gap-2">
                  {amenities.map((amenity) => (
                    <div key={amenity}
                      className="flex items-center gap-2.5 rounded-xl border px-3 py-2"
                      style={{ background: 'var(--color-bg)', borderColor: 'var(--color-border-subtle)' }}>
                      <CheckCircle2 size={13} style={{ color: 'var(--color-gold)', shrink: 0 }} />
                      <span className="text-sm font-medium leading-snug" style={{ color: 'var(--color-text-secondary)' }}>{amenity}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed p-4 text-sm" style={{ color: 'var(--color-text-light)' }}>
                  No amenities listed for this room.
                </div>
              )}
            </div>

            {/* Quick info row — total rooms + availability */}
            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="rounded-xl border px-3 py-2.5" style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)' }}>
                <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--color-text-light)' }}>Total rooms</p>
                <p className="text-lg font-bold mt-0.5" style={{ color: 'var(--color-text-primary)' }}>{category.totalRooms ?? 0}</p>
              </div>
              <div className="rounded-xl border px-3 py-2.5" style={{ background: 'rgba(184,149,42,0.06)', borderColor: 'rgba(184,149,42,0.2)' }}>
                <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--color-text-light)' }}>Available</p>
                <p className="text-lg font-bold mt-0.5" style={{ color: 'var(--color-gold)' }}>{currentAvailableRooms}</p>
              </div>
            </div>

            {/* CTA */}
            <button
              type="button"
              onClick={handleSelectRoom}
              className="mt-3 w-full rounded-2xl px-5 py-3 text-sm font-semibold flex items-center justify-center gap-2 transition-transform hover:-translate-y-0.5 cursor-pointer shrink-0"
              style={{ background: 'var(--color-primary)', color: 'white', boxShadow: 'var(--shadow-md)' }}
            >
              Select this room and continue booking
              <ArrowRight size={15} />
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
    <div className="rounded-xl border p-2.5" style={{ background: 'var(--color-bg)', borderColor: 'var(--color-border-subtle)' }}>
      <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em]" style={{ color: 'var(--color-text-light)' }}>
        <span style={{ color: 'var(--color-gold)' }}>{icon}</span>
        {label}
      </div>
      <p className="mt-1 text-sm font-semibold leading-snug" style={{ color: 'var(--color-text-primary)' }}>
        {value}
      </p>
    </div>
  )
}

export default RoomCategoryDetailsModal
