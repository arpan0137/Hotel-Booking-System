import { useRef, useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import HotelCard, { HotelCardSkeleton } from './HotelCard'

/**
 * Reusable horizontal-scroll recommendation strip.
 *
 * Props:
 *   title       string   — section heading
 *   subtitle    string   — optional subheading
 *   icon        node     — lucide icon element rendered beside title
 *   badge       string   — small badge label (e.g. "Trending")
 *   badgeColor  string   — CSS color for the badge background (default: primary)
 *   hotels      array    — RecommendationDto[] from API
 *   isLoading   bool
 *   skeletonCount number — how many skeletons to show while loading (default 4)
 */
function RecommendationSection({
  title,
  subtitle,
  icon,
  badge,
  badgeColor,
  hotels = [],
  isLoading = false,
  skeletonCount = 4,
}) {
  const scrollRef = useRef(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  const checkScroll = () => {
    const el = scrollRef.current
    if (!el) return
    // Allow a margin of 2px for subpixel/rounding issues
    setCanScrollLeft(el.scrollLeft > 2)
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 2)
  }

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return

    checkScroll()

    // Add scroll listener
    el.addEventListener('scroll', checkScroll)

    // ResizeObserver to detect width changes dynamically
    const observer = new ResizeObserver(() => checkScroll())
    observer.observe(el)

    return () => {
      el.removeEventListener('scroll', checkScroll)
      observer.disconnect()
    }
  }, [hotels, isLoading])

  const scroll = (dir) => {
    if (!scrollRef.current) return
    const amount = scrollRef.current.offsetWidth * 0.75
    scrollRef.current.scrollBy({ left: dir === 'left' ? -amount : amount, behavior: 'smooth' })
  }

  // Don't render the section at all when data loaded and empty
  if (!isLoading && hotels.length === 0) return null

  return (
    <section style={{ padding: '3.5rem 0 0' }}>
      <div className="container-xl">

        {/* Header row */}
        <div className="flex items-end justify-between mb-6 gap-4">
          <div className="flex items-start gap-3">
            {icon && (
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
                style={{ background: '#EEF2FF' }}
                aria-hidden="true"
              >
                {icon}
              </div>
            )}
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <h2
                  className="text-section-title font-heading"
                  style={{ color: 'var(--color-text-primary)', lineHeight: 1.2 }}
                >
                  {title}
                </h2>
                {badge && (
                  <span
                    className="text-[10px] font-bold uppercase tracking-[0.18em] px-2.5 py-0.5 rounded-full"
                    style={{
                      background: badgeColor ? `${badgeColor}18` : '#EEF2FF',
                      color: badgeColor ?? 'var(--color-primary)',
                      border: `1px solid ${badgeColor ? `${badgeColor}30` : 'rgba(30,58,138,0.15)'}`,
                    }}
                  >
                    {badge}
                  </span>
                )}
              </div>
              {subtitle && (
                <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>{subtitle}</p>
              )}
            </div>
          </div>

          {/* Scroll arrows — desktop only */}
          <div className="hidden sm:flex items-center gap-2 shrink-0">
            <button
              onClick={() => scroll('left')}
              disabled={!canScrollLeft}
              className="w-9 h-9 rounded-lg flex items-center justify-center border transition-all"
              style={{
                background: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-secondary)',
                cursor: !canScrollLeft ? 'not-allowed' : 'pointer',
                opacity: !canScrollLeft ? 0.35 : 1
              }}
              aria-label="Scroll left"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={() => scroll('right')}
              disabled={!canScrollRight}
              className="w-9 h-9 rounded-lg flex items-center justify-center border transition-all"
              style={{
                background: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-secondary)',
                cursor: !canScrollRight ? 'not-allowed' : 'pointer',
                opacity: !canScrollRight ? 0.35 : 1
              }}
              aria-label="Scroll right"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* Scroll container */}
        <div
          ref={scrollRef}
          className="flex gap-5 overflow-x-auto pb-4"
          style={{
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            WebkitOverflowScrolling: 'touch',
          }}
        >
          {isLoading
            ? Array.from({ length: skeletonCount }).map((_, i) => (
                <div key={i} className="shrink-0" style={{ width: 'clamp(260px, 30vw, 320px)' }}>
                  <HotelCardSkeleton />
                </div>
              ))
            : hotels.map(hotel => (
                <div key={hotel.id} className="shrink-0" style={{ width: 'clamp(260px, 30vw, 320px)' }}>
                  <RecommendedHotelCard hotel={hotel} />
                </div>
              ))
          }
        </div>
      </div>
    </section>
  )
}

/**
 * Thin wrapper around HotelCard that maps RecommendationDto → HotelCard shape
 * and overlays the reason tag badge on the card image.
 */
function RecommendedHotelCard({ hotel }) {
  // Map RecommendationDto fields to HotelCard's expected shape
  const normalized = {
    id:           hotel.id,
    name:         hotel.name,
    location:     hotel.location,
    pricePerNight: hotel.pricePerNight,
    starCategory: hotel.starCategory,
    rating:       hotel.rating,
    reviewCount:  hotel.reviewCount,
    imageUrl:     hotel.imageUrl,
    amenities:    hotel.amenities ?? [],
    description:  '',
  }

  return <HotelCard hotel={normalized} />
}

export default RecommendationSection
