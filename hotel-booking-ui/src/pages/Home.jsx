import { useState, useMemo, useEffect } from 'react'
import { MapPin, CalendarDays, Bed, Search, X, ChevronLeft, ChevronRight, SlidersHorizontal, Shield, Award, Clock, TrendingUp, Sparkles, Heart } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '../context/AuthContext'
import HotelAdminHome from './HotelAdminHome'
import HotelCard, { HotelCardSkeleton } from '../components/HotelCard'
import RecommendationSection from '../components/RecommendationSection'
import CustomSelect from '../components/CustomSelect'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import { useHotelsSearch } from '../hooks/queries/useHotels'
import {
  useTrendingHotels,
  useFeaturedHotels,
  usePersonalizedHotels,
} from '../hooks/queries/useRecommendations'

const POPULAR_CITIES = ['Surat', 'Mumbai', 'Delhi', 'Bangalore', 'Goa', 'Jaipur', 'Ahmedabad']
const AMENITIES_LIST = ['Wifi', 'Pool', 'Parking', 'Gym', 'Breakfast', 'Spa', 'AC']

const TRUST_BADGES = [
  { icon: Shield, label: 'Verified Properties', desc: 'Every hotel is personally verified' },
  { icon: Award, label: 'Best Rate Guarantee', desc: 'Find a lower price? We match it' },
  { icon: Clock, label: '24/7 Support', desc: 'Expert help around the clock' }
]

function Home() {
  const { user } = useAuth()

  const [location, setLocation] = useState('')
  const [searched, setSearched] = useState(false)
  const [rooms, setRooms] = useState(1)
  const [startDate, setStartDate] = useState(null)
  const [endDate, setEndDate] = useState(null)
  const [priceFilter, setPriceFilter] = useState('all')
  const [ratingFilter, setRatingFilter] = useState('all')
  const [sortBy, setSortBy] = useState('default')
  const [selectedAmenities, setSelectedAmenities] = useState([])
  const [page, setPage] = useState(1)
  const [pageSize] = useState(6)

  const searchParams = useMemo(() => {
    const params = { location, page, pageSize, rooms }
    if (startDate) params.checkIn = startDate.toISOString()
    if (endDate) params.checkOut = endDate.toISOString()
    if (priceFilter === 'under1500') { params.maxPrice = '1500' }
    else if (priceFilter === '1500to4000') { params.minPrice = '1500'; params.maxPrice = '4000' }
    else if (priceFilter === 'above4000') { params.minPrice = '4000' }
    if (ratingFilter !== 'all') params.minRating = ratingFilter
    if (selectedAmenities.length > 0) params.amenities = selectedAmenities.join(',')
    if (sortBy !== 'default') {
      const sortMap = { priceLow: 'price_asc', priceHigh: 'price_desc', popularity: 'rating_desc' }
      params.sortBy = sortMap[sortBy]
    }
    return params
  }, [location, page, pageSize, rooms, startDate, endDate, priceFilter, ratingFilter, selectedAmenities, sortBy])

  const { data, isLoading: loading, isError } = useHotelsSearch(searchParams, {
    enabled: searched && !!location.trim(),
  })

  const hotels = data?.items || []
  const totalCount = data?.totalCount || 0
  const totalPages = data?.totalPages || 0

  useEffect(() => {
    if (isError) toast.error('Could not load hotels. Please try again.')
  }, [isError])

  useEffect(() => {
    if (searched && page === 1 && !loading && hotels.length > 0) {
      document.getElementById('results')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [searched, loading])

  // Recommendation hooks — always called at top level, enabled conditionally
  const isRegularUser = user?.role === 'user'
  const { data: trendingHotels = [],     isLoading: trendingLoading    } = useTrendingHotels()
  const { data: featuredHotels = [],     isLoading: featuredLoading    } = useFeaturedHotels()
  const { data: personalizedHotels = [], isLoading: personalizedLoading } = usePersonalizedHotels(isRegularUser)

  if (user?.role === 'hotel_admin') return <HotelAdminHome />

  const handleSearch = () => {
    if (!location.trim()) return
    setPage(1)
    setSearched(true)
  }

  const handleSearchByCity = (city) => {
    setLocation(city)
    setPage(1)
    setSearched(true)
  }

  const toggleAmenity = (amenity) => {
    setSelectedAmenities(prev =>
      prev.includes(amenity) ? prev.filter(a => a !== amenity) : [...prev, amenity]
    )
    setPage(1)
  }

  const resetFilters = () => {
    setPriceFilter('all'); setRatingFilter('all'); setSortBy('default')
    setSelectedAmenities([]); setPage(1)
  }

  const clearSearch = () => {
    setLocation(''); setStartDate(null); setEndDate(null)
    setRooms(1); setSearched(false); resetFilters()
  }

  const hasFilters = priceFilter !== 'all' || ratingFilter !== 'all' || sortBy !== 'default' || selectedAmenities.length > 0

  return (
    <div className="page-enter">
      {/* ── Hero Section ────────────────────────────────── */}
      <section
        className="relative overflow-hidden"
        style={{
          background: 'linear-gradient(160deg, #F8F7F4 0%, #EEF2FF 50%, #F8F7F4 100%)',
          paddingTop: '8rem',
          paddingBottom: '5.5rem',
        }}
      >
        {/* Decorative elements */}
        <div
          className="absolute top-0 right-0 w-[600px] h-[600px] pointer-events-none"
          style={{
            background: 'radial-gradient(circle at 70% 30%, rgba(30,58,138,0.06) 0%, transparent 70%)',
          }}
          aria-hidden="true"
        />
        <div
          className="absolute bottom-0 left-0 w-80 h-80 pointer-events-none"
          style={{
            background: 'radial-gradient(circle, rgba(184,149,42,0.05) 0%, transparent 70%)',
          }}
          aria-hidden="true"
        />

        <div className="container-xl relative">
          {/* Eyebrow */}
          <div className="flex justify-center" style={{ marginBottom: '2rem' }}>
            <span className="badge badge-primary flex items-center gap-1.5">
              <Award size={11} />
              India's Premium Hotel Discovery Platform
            </span>
          </div>

          {/* Heading */}
          <h1
            className="text-hero text-center font-heading"
            style={{ color: 'var(--color-text-primary)', marginBottom: '1.25rem' }}
          >
            Find Your Perfect{' '}
            <span className="relative inline-block" style={{ color: 'var(--color-primary)' }}>
              Stay
              <svg
                className="absolute left-0 w-full"
                style={{ bottom: '-6px' }}
                height="8"
                viewBox="0 0 200 8"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M2 6 C50 2, 150 2, 198 6"
                  stroke="#B8952A"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
            </span>
          </h1>

          <p
            className="text-center"
            style={{
              color: 'var(--color-text-muted)',
              lineHeight: '1.75',
              fontWeight: '400',
              fontSize: '1.0625rem',
              maxWidth: '44rem',
              marginBottom: '3rem',
              marginInline: 'auto',
            }}
          >
            Curated luxury hotels, seamless booking, and unforgettable experiences across India.
          </p>

          {/* Search Bar */}
          <div
            style={{
              maxWidth: '880px',
              margin: '0 auto',
              background: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              borderRadius: '16px',
              boxShadow: 'var(--shadow-xl)',
              padding: '8px',
              display: 'flex',
              flexDirection: 'row',
              gap: '6px',
              alignItems: 'stretch',
            }}
          >
            {/* Location */}
            <label
              style={{
                flex: '2 1 220px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                padding: '14px 20px',
                borderRadius: '10px',
                background: 'var(--color-bg)',
                cursor: 'text',
                minWidth: 0,
              }}
            >
              <span
                className="input-label"
                style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '6px' }}
              >
                <MapPin size={10} style={{ color: 'var(--color-gold)', flexShrink: 0 }} />
                Destination
              </span>
              <input
                type="text"
                placeholder="City, hotel, or area..."
                value={location}
                onChange={e => setLocation(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSearch()}
                style={{
                  background: 'transparent', border: 'none', outline: 'none',
                  width: '100%', fontSize: '0.9rem', fontWeight: '500',
                  color: 'var(--color-text-primary)', fontFamily: 'inherit',
                }}
                aria-label="Search destination"
              />
            </label>

            {/* Divider */}
            <div style={{ width: '1px', background: 'var(--color-border)', margin: '10px 0', flexShrink: 0 }} aria-hidden="true" />

            {/* Dates */}
            <label
              style={{
                flex: '2 1 200px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                padding: '14px 20px',
                borderRadius: '10px',
                background: 'var(--color-bg)',
                cursor: 'pointer',
                minWidth: 0,
                position: 'relative',
              }}
            >
              <span
                className="input-label"
                style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '6px' }}
              >
                <CalendarDays size={10} style={{ color: 'var(--color-gold)', flexShrink: 0 }} />
                Stay Dates
              </span>
              <DatePicker
                selected={startDate}
                onChange={dates => { const [s, e] = dates; setStartDate(s); setEndDate(e) }}
                startDate={startDate}
                endDate={endDate}
                selectsRange
                minDate={new Date()}
                placeholderText="Check-in → Check-out"
                dateFormat="MMM d, yyyy"
                onKeyDown={e => e.preventDefault()}
                wrapperClassName="datepicker-wrapper"
                popperPlacement="bottom"
                monthsShown={1}
                className="datepicker-input"
              />
            </label>

            {/* Divider */}
            <div style={{ width: '1px', background: 'var(--color-border)', margin: '10px 0', flexShrink: 0 }} aria-hidden="true" />

            {/* Rooms */}
            <label
              style={{
                flex: '0 0 120px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                padding: '14px 20px',
                borderRadius: '10px',
                background: 'var(--color-bg)',
                cursor: 'text',
              }}
            >
              <span
                className="input-label"
                style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '6px' }}
              >
                <Bed size={10} style={{ color: 'var(--color-gold)', flexShrink: 0 }} />
                Rooms
              </span>
              <input
                type="number"
                min="1"
                value={rooms}
                onChange={e => setRooms(e.target.value)}
                onBlur={() => { if (!rooms || rooms < 1) setRooms(1) }}
                style={{
                  background: 'transparent', border: 'none', outline: 'none',
                  width: '100%', fontSize: '0.9rem', fontWeight: '500',
                  color: 'var(--color-text-primary)', fontFamily: 'inherit',
                }}
                aria-label="Number of rooms"
              />
            </label>

            {/* Search Button */}
            <button
              onClick={handleSearch}
              disabled={loading || !location.trim()}
              className="btn btn-primary"
              style={{ borderRadius: '10px', padding: '0 28px', fontSize: '0.9375rem', flexShrink: 0, minWidth: '120px', alignSelf: 'stretch' }}
              aria-label="Search hotels"
              id="search-btn"
            >
              {loading
                ? <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ width: '15px', height: '15px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite', display: 'inline-block', flexShrink: 0 }} />
                    Searching
                  </span>
                : <><Search size={16} style={{ marginRight: '6px' }} />Search</>
              }
            </button>
          </div>

          {/* Popular Destinations */}
          {!searched && (
            <div style={{ marginTop: '2.25rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px' }}>
              <span className="text-label" style={{ color: 'var(--color-text-light)' }}>Popular Destinations</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '8px' }}>
                {POPULAR_CITIES.map(city => (
                  <button
                    key={city}
                    onClick={() => handleSearchByCity(city)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '6px',
                      fontSize: '0.875rem', fontWeight: '500',
                      padding: '8px 18px', borderRadius: '9999px',
                      border: '1px solid var(--color-border)',
                      background: 'var(--color-surface)',
                      color: 'var(--color-text-secondary)',
                      fontFamily: 'inherit', cursor: 'pointer',
                      transition: 'all 150ms ease',
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.borderColor = 'var(--color-primary)'
                      e.currentTarget.style.color = 'var(--color-primary)'
                      e.currentTarget.style.background = '#EEF2FF'
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.borderColor = 'var(--color-border)'
                      e.currentTarget.style.color = 'var(--color-text-secondary)'
                      e.currentTarget.style.background = 'var(--color-surface)'
                    }}
                  >
                    <MapPin size={12} style={{ color: 'var(--color-gold)' }} />
                    {city}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ── Trust Badges ─────────────────────────────────── */}
      {!searched && (
        <section
          style={{ padding: '4rem 0', borderTop: '1px solid var(--color-border)', borderBottom: '1px solid var(--color-border)', background: 'var(--color-surface)' }}
        >
          <div className="container-xl">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {TRUST_BADGES.map(({ icon: Icon, label, desc }) => (
                <div key={label} className="flex items-start gap-4">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                    style={{ background: '#EEF2FF' }}
                    aria-hidden="true"
                  >
                    <Icon size={18} style={{ color: 'var(--color-primary)' }} />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold mb-0.5" style={{ color: 'var(--color-text-primary)' }}>
                      {label}
                    </h3>
                    <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Recommendations (pre-search only) ───────────────── */}
      {!searched && (
        <div style={{ paddingBottom: '5rem' }}>

          {/* Personalized — only for logged-in users with booking history */}
          {isRegularUser && (
            <RecommendationSection
              title="Picked for You"
              subtitle="Based on your booking history and preferences"
              icon={<Heart size={18} style={{ color: 'var(--color-primary)' }} />}
              badge="Personal"
              badgeColor="var(--color-primary)"
              hotels={personalizedHotels}
              isLoading={personalizedLoading}
            />
          )}

          {/* Trending */}
          <RecommendationSection
            title="Trending Now"
            subtitle="Most booked and highest rated hotels this month"
            icon={<TrendingUp size={18} style={{ color: 'var(--color-primary)' }} />}
            badge="Hot"
            badgeColor="#EF4444"
            hotels={trendingHotels}
            isLoading={trendingLoading}
          />

          {/* Featured / Popular */}
          <RecommendationSection
            title="Featured Hotels"
            subtitle="Top-rated properties hand-picked across India"
            icon={<Sparkles size={18} style={{ color: 'var(--color-gold)' }} />}
            badge="Editor's Pick"
            badgeColor="var(--color-gold)"
            hotels={featuredHotels}
            isLoading={featuredLoading}
          />
        </div>
      )}

      {/* ── Filters (when searched) ───────────────────────── */}
      {/* ── Filters (when searched) ───────────────────────── */}
      {searched && (
        <section
          id="results"
          className="sticky top-[72px] z-50 py-3.5 border-b"
          style={{ background: 'rgba(248,247,244,0.96)', backdropFilter: 'blur(12px)', borderColor: 'var(--color-border)' }}
        >
          <div className="container-xl">
            <div className="flex flex-col gap-3">
              {/* Top Row: Dropdowns & Actions */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2 mr-1">
                    <SlidersHorizontal size={13} style={{ color: 'var(--color-text-muted)' }} />
                    <span className="text-label" style={{ color: 'var(--color-text-muted)', fontSize: '10px' }}>Filters</span>
                  </div>

                  <CustomSelect
                    value={priceFilter}
                    onChange={val => { setPriceFilter(val); setPage(1) }}
                    placeholder="Price Range"
                    options={[
                      { label: 'Any Price', value: 'all' },
                      { label: 'Under ₹1,500', value: 'under1500' },
                      { label: '₹1,500 – ₹4,000', value: '1500to4000' },
                      { label: 'Above ₹4,000', value: 'above4000' }
                    ]}
                  />
                  <CustomSelect
                    value={ratingFilter}
                    onChange={val => { setRatingFilter(val); setPage(1) }}
                    placeholder="Rating"
                    options={[
                      { label: 'Any Rating', value: 'all' },
                      { label: '4.5 & above', value: '4.5' },
                      { label: '4.0 & above', value: '4.0' },
                      { label: '3.5 & above', value: '3.5' }
                    ]}
                  />
                  <CustomSelect
                    value={sortBy}
                    onChange={val => { setSortBy(val); setPage(1) }}
                    placeholder="Sort By"
                    options={[
                      { label: 'Best Match', value: 'default' },
                      { label: 'Price: Low to High', value: 'priceLow' },
                      { label: 'Price: High to Low', value: 'priceHigh' },
                      { label: 'Top Rated', value: 'popularity' }
                    ]}
                  />
                </div>

                {/* Actions */}
                <div className="flex items-center gap-3">
                  {hasFilters && (
                    <button
                      onClick={resetFilters}
                      className="text-[11px] font-bold uppercase tracking-wider px-3.5 py-2 rounded-lg transition-all cursor-pointer border"
                      style={{ background: '#FEF2F2', color: '#DC2626', borderColor: '#FEE2E2' }}
                    >
                      Reset
                    </button>
                  )}
                  <button
                    onClick={clearSearch}
                    className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer border-none transition-colors bg-transparent"
                    style={{ color: 'var(--color-text-muted)' }}
                    onMouseEnter={e => e.currentTarget.style.color = 'var(--color-text-primary)'}
                    onMouseLeave={e => e.currentTarget.style.color = 'var(--color-text-muted)'}
                  >
                    <X size={13} /> Clear search
                  </button>
                </div>
              </div>

              {/* Bottom Row: Amenity Pills */}
              <div 
                className="flex flex-wrap items-center gap-2 pt-2.5 border-t border-dashed" 
                style={{ borderColor: 'var(--color-border)' }}
              >
                <span className="text-[10px] font-bold uppercase tracking-wider mr-2" style={{ color: 'var(--color-text-light)' }}>
                  Amenities:
                </span>
                <div className="flex gap-1.5 flex-wrap">
                  {AMENITIES_LIST.map(a => (
                    <button
                      key={a}
                      onClick={() => toggleAmenity(a)}
                      className="text-[11px] font-semibold px-3 py-1 rounded-full cursor-pointer border transition-all"
                      style={
                        selectedAmenities.includes(a)
                          ? { background: 'var(--color-primary)', color: 'white', borderColor: 'var(--color-primary)' }
                          : { background: 'var(--color-surface)', color: 'var(--color-text-secondary)', borderColor: 'var(--color-border)' }
                      }
                      aria-pressed={selectedAmenities.includes(a)}
                    >
                      {a}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── Results ──────────────────────────────────────── */}
      <section className="container-xl pt-8 pb-16">

        {/* Results Header */}
        {searched && (hotels.length > 0 || loading) && (
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-page-title mb-1" style={{ color: 'var(--color-text-primary)' }}>
                Hotels in{' '}
                <span style={{ color: 'var(--color-primary)' }}>{location}</span>
              </h2>
              {!loading && (
                <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
                  {totalCount} {totalCount === 1 ? 'property' : 'properties'} found
                </p>
              )}
            </div>
          </div>
        )}

        {/* Loading Skeletons */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(n => <HotelCardSkeleton key={n} />)}
          </div>
        )}

        {/* Empty State */}
        {!loading && searched && hotels.length === 0 && (
          <div
            className="text-center py-24 rounded-2xl"
            style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}
          >
            <div
              className="w-16 h-16 rounded-2xl mx-auto mb-5 flex items-center justify-center"
              style={{ background: '#EEF2FF' }}
              aria-hidden="true"
            >
              <MapPin size={28} style={{ color: 'var(--color-primary)' }} />
            </div>
            <h3 className="text-section-title mb-2" style={{ color: 'var(--color-text-primary)' }}>
              No hotels found
            </h3>
            <p className="text-sm mb-8 max-w-xs mx-auto" style={{ color: 'var(--color-text-muted)' }}>
              Try adjusting your search filters or exploring a different destination.
            </p>
            <button
              onClick={clearSearch}
              className="btn btn-outline"
            >
              Start Over
            </button>
          </div>
        )}

        {/* Hotel Grid */}
        {!loading && hotels.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {hotels.map(hotel => <HotelCard key={hotel.id} hotel={hotel} />)}
          </div>
        )}

        {/* Pagination */}
        {searched && !loading && totalPages > 1 && (
          <div className="flex justify-center items-center gap-1.5 mt-12" role="navigation" aria-label="Pagination">
            <button
              disabled={page === 1}
              onClick={() => setPage(p => p - 1)}
              className="w-9 h-9 rounded-lg flex items-center justify-center border transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
              style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)', color: 'var(--color-text-secondary)' }}
              aria-label="Previous page"
            >
              <ChevronLeft size={15} />
            </button>

            {[...Array(totalPages)].map((_, i) => (
              <button
                key={i + 1}
                onClick={() => setPage(i + 1)}
                className="w-9 h-9 rounded-lg flex items-center justify-center text-sm font-semibold transition-all cursor-pointer border"
                style={
                  page === i + 1
                    ? { background: 'var(--color-primary)', color: 'white', borderColor: 'var(--color-primary)' }
                    : { background: 'var(--color-surface)', color: 'var(--color-text-secondary)', borderColor: 'var(--color-border)' }
                }
                aria-label={`Page ${i + 1}`}
                aria-current={page === i + 1 ? 'page' : undefined}
              >
                {i + 1}
              </button>
            ))}

            <button
              disabled={page === totalPages}
              onClick={() => setPage(p => p + 1)}
              className="w-9 h-9 rounded-lg flex items-center justify-center border transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
              style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)', color: 'var(--color-text-secondary)' }}
              aria-label="Next page"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        )}
      </section>
    </div>
  )
}

export default Home
