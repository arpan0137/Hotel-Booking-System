import { useNavigate } from 'react-router-dom'
import { MapPin, Star, ArrowUpRight, Wifi, Dumbbell, Car, Coffee, Waves, Sparkles, Wind } from 'lucide-react'

// Map amenity name to icon
const amenityIcons = {
  wifi: Wifi, pool: Waves, parking: Car, gym: Dumbbell,
  breakfast: Coffee, spa: Sparkles, ac: Wind
}

function getAmenityIcon(name) {
  const key = name.toLowerCase()
  return amenityIcons[key] || null
}

function HotelCardSkeleton() {
  return (
    <div className="skeleton-card overflow-hidden">
      <div className="skeleton h-56 w-full" />
      <div className="p-5">
        <div className="skeleton h-5 w-2/3 mb-3 rounded" />
        <div className="skeleton h-3.5 w-1/2 mb-5 rounded" />
        <div className="flex gap-2 mb-5">
          <div className="skeleton h-5 w-14 rounded-full" />
          <div className="skeleton h-5 w-14 rounded-full" />
          <div className="skeleton h-5 w-14 rounded-full" />
        </div>
        <div className="flex items-center justify-between pt-4 border-t" style={{ borderColor: 'var(--color-border-subtle)' }}>
          <div className="skeleton h-7 w-24 rounded" />
          <div className="skeleton h-9 w-9 rounded-lg" />
        </div>
      </div>
    </div>
  )
}

function HotelCard({ hotel }) {
  const navigate = useNavigate()
  const fallbackImage = `https://picsum.photos/seed/${hotel.id}/600/400`
  const stars = hotel.starCategory || 4
  const amenities = hotel.amenities || []

  const handleClick = () => navigate(`/hotels/${hotel.id}`)

  return (
    <article
      className="card flex flex-col overflow-hidden group cursor-pointer"
      onClick={handleClick}
      tabIndex={0}
      onKeyDown={e => e.key === 'Enter' && handleClick()}
      aria-label={`${hotel.name} — ${hotel.location}`}
      style={{ borderRadius: 'var(--radius-xl)' }}
    >
      {/* Image Area */}
      <div className="relative overflow-hidden" style={{ height: '220px' }}>
        <img
          src={hotel.imageUrl || fallbackImage}
          alt={hotel.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          onError={e => { e.target.src = fallbackImage }}
          loading="lazy"
        />

        {/* Gradient overlay */}
        <div
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(to top, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.10) 50%, transparent 100%)'
          }}
        />

        {/* Top Badges Row */}
        <div className="absolute top-3 left-3 right-3 flex items-start justify-between">
          {/* Stars */}
          <div
            className="flex items-center gap-0.5 px-2.5 py-1 rounded-full text-xs font-semibold"
            style={{ background: 'rgba(0,0,0,0.50)', color: '#F0C96A', backdropFilter: 'blur(6px)' }}
            aria-label={`${stars} star hotel`}
          >
            {[...Array(Math.min(stars, 5))].map((_, i) => (
              <Star key={i} size={10} className="fill-current" />
            ))}
          </div>

          {/* Rating */}
          <div
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold"
            style={{ background: 'rgba(255,255,255,0.95)', color: 'var(--color-text-primary)' }}
          >
            <Star size={11} className="fill-yellow-400 text-yellow-400" />
            {hotel.rating?.toFixed(1) ?? '4.0'}
            {hotel.reviewCount > 0 && (
              <span style={{ color: 'var(--color-text-muted)', fontWeight: '500' }}>
                ({hotel.reviewCount})
              </span>
            )}
          </div>
        </div>

        {/* Bottom Location */}
        <div className="absolute bottom-3 left-3 flex items-center gap-1.5">
          <MapPin size={12} className="text-white shrink-0" />
          <span className="text-white text-xs font-semibold tracking-wide">{hotel.location}</span>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5 flex flex-col flex-1">
        <h2
          className="font-semibold text-base mb-1 leading-snug group-hover:text-amber-700 transition-colors duration-200 line-clamp-2"
          style={{ color: 'var(--color-text-primary)', fontFamily: "'Montserrat', sans-serif" }}
        >
          {hotel.name}
        </h2>

        {hotel.description && (
          <p className="text-sm mb-4 line-clamp-2" style={{ color: 'var(--color-text-muted)' }}>
            {hotel.description}
          </p>
        )}

        {/* Amenity Chips */}
        {amenities.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {amenities.slice(0, 3).map(a => {
              const Icon = getAmenityIcon(a)
              return (
                <span
                  key={a}
                  className="flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full"
                  style={{
                    background: 'var(--color-bg-alt)',
                    color: 'var(--color-text-secondary)',
                    border: '1px solid var(--color-border-subtle)'
                  }}
                >
                  {Icon && <Icon size={10} />}
                  {a}
                </span>
              )
            })}
            {amenities.length > 3 && (
              <span
                className="text-[11px] font-medium px-2 py-0.5 rounded-full"
                style={{ background: 'var(--color-bg-alt)', color: 'var(--color-text-muted)', border: '1px solid var(--color-border-subtle)' }}
              >
                +{amenities.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Spacer */}
        <div className="flex-1" />

        {/* Footer Row */}
        <div
          className="flex items-center justify-between pt-4 mt-2"
          style={{ borderTop: '1px solid var(--color-border-subtle)' }}
        >
          <div>
            <span className="text-[11px] font-medium block mb-0.5" style={{ color: 'var(--color-text-muted)' }}>
              Starting from
            </span>
            <div className="flex items-baseline gap-1">
              <span className="text-lg font-bold" style={{ color: 'var(--color-text-primary)' }}>
                ₹{hotel.pricePerNight.toLocaleString()}
              </span>
              <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>/night</span>
            </div>
          </div>

          <button
            onClick={e => { e.stopPropagation(); navigate(`/hotels/${hotel.id}`) }}
            className="flex items-center gap-1.5 btn btn-primary btn-sm"
            aria-label={`View ${hotel.name}`}
          >
            View
            <ArrowUpRight size={13} />
          </button>
        </div>
      </div>
    </article>
  )
}

export { HotelCardSkeleton }
export default HotelCard
