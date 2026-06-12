import { useState, useEffect, useRef } from 'react'
import { MapPin, CalendarDays, Bed, Search, X, ChevronLeft, ChevronRight, Map } from 'lucide-react'
import HotelCard from '../components/HotelCard'
import CustomSelect from '../components/CustomSelect'
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

function Home() {
  const [location, setLocation] = useState('')
  const [hotels, setHotels] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [searched, setSearched] = useState(false)
  const [rooms, setRooms] = useState(1)

  // Date state
  const [startDate, setStartDate] = useState(null)
  const [endDate, setEndDate] = useState(null)

  // Filters state
  const [priceFilter, setPriceFilter] = useState('all')
  const [ratingFilter, setRatingFilter] = useState('all')
  const [sortBy, setSortBy] = useState('default')
  const [selectedAmenities, setSelectedAmenities] = useState([])
  
  // Pagination state
  const [page, setPage] = useState(1)
  const [pageSize] = useState(6)
  const [totalPages, setTotalPages] = useState(0)
  const [totalCount, setTotalCount] = useState(0)

  // Refs for date pickers
  const checkInRef = useRef(null)
  const checkOutRef = useRef(null)

  const amenitiesList = ['Wifi', 'Pool', 'Parking', 'Gym', 'Breakfast', 'Spa', 'AC']

  const fetchHotels = async (currentPage = 1) => {
    if (!location.trim() && !searched) return
    
    setLoading(true)
    setError('')
    try {
      const params = new URLSearchParams({
        location: location,
        page: currentPage,
        pageSize: pageSize,
        rooms: rooms
      })

      if (startDate) params.append('checkIn', startDate.toISOString())
      if (endDate) params.append('checkOut', endDate.toISOString())

      // Map UI filters to API params
      if (priceFilter === 'under1500') {
        params.append('maxPrice', '1500')
      } else if (priceFilter === '1500to4000') {
        params.append('minPrice', '1500')
        params.append('maxPrice', '4000')
      } else if (priceFilter === 'above4000') {
        params.append('minPrice', '4000')
      }

      if (ratingFilter !== 'all') {
        params.append('minRating', ratingFilter)
      }

      if (selectedAmenities.length > 0) {
        params.append('amenities', selectedAmenities.join(','))
      }

      if (sortBy !== 'default') {
        const sortMap = {
          priceLow: 'price_asc',
          priceHigh: 'price_desc',
          popularity: 'rating_desc'
        }
        params.append('sortBy', sortMap[sortBy])
      }

      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/hotels/search?${params.toString()}`)
      if (!res.ok) throw new Error()
      
      const data = await res.json()
      setHotels(data.items)
      setTotalCount(data.totalCount)
      setTotalPages(data.totalPages)
      setPage(data.page)
      setSearched(true)
      
      // Scroll to results on first search
      if (currentPage === 1 && searched) {
        window.scrollTo({ top: 600, behavior: 'smooth' })
      }
    } catch {
      setError('Could not connect to server. Make sure the API is running.')
      setHotels([])
    } finally {
      setLoading(false)
    }
  }

  // Trigger search when location, filters or page changes
  useEffect(() => {
    if (searched) {
      fetchHotels(page)
    }
  }, [priceFilter, ratingFilter, sortBy, selectedAmenities, page])

  const handleInitialSearch = () => {
    if (!location.trim()) return
    setPage(1)
    fetchHotels(1)
  }

  const handleSearchByCity = (city) => {
    setLocation(city)
    setPage(1)
    // Directly fetch to avoid waiting for location state update
    const triggerSearch = async () => {
      setLoading(true)
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/hotels/search?location=${encodeURIComponent(city)}&page=1&pageSize=${pageSize}`)
        const data = await res.json()
        setHotels(data.items)
        setTotalCount(data.totalCount)
        setTotalPages(data.totalPages)
        setPage(1)
        setSearched(true)
      } catch {
        setError('Error fetching hotels')
      } finally {
        setLoading(false)
      }
    }
    triggerSearch()
  }

  const toggleAmenity = (amenity) => {
    setSelectedAmenities(prev => 
      prev.includes(amenity) 
        ? prev.filter(a => a !== amenity) 
        : [...prev, amenity]
    )
    setPage(1)
  }

  const resetFilters = () => {
    setPriceFilter('all')
    setRatingFilter('all')
    setSortBy('default')
    setSelectedAmenities([])
    setPage(1)
  }

  const clearSearch = () => {
    setLocation('')
    setStartDate(null)
    setEndDate(null)
    setRooms(1)
    setHotels([])
    setSearched(false)
    setError('')
    resetFilters()
  }

  return (
    <>
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6 z-50">
        <div className="max-w-6xl mx-auto text-center relative z-10">
          <span className="inline-block px-4 py-1.5 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-bold uppercase tracking-wider mb-6 border border-indigo-500/20">
            Premium Stays & Experiences
          </span>
          <h1 className="text-5xl md:text-7xl font-bold mb-6 text-white tracking-tight leading-tight">
            Discover the <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">Extraordinary</span>
          </h1>
          <p className="text-gray-400 text-lg md:text-xl mb-12 max-w-2xl mx-auto font-light leading-relaxed">
            Experience luxury like never before with our curated collection of premium hotels across India.
          </p>

          <div className="glass-dark rounded-[2.5rem] p-3 flex flex-col md:flex-row gap-3 shadow-2xl max-w-5xl mx-auto border border-white/10 items-stretch relative z-[100]">
            {/* Location Box */}
            <label className="flex-[1.5] flex flex-col items-start px-6 py-2 bg-white/5 rounded-3xl border border-white/10 focus-within:border-indigo-500/50 transition-all group cursor-text">
              <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-1 group-focus-within:text-indigo-300">Location</span>
              <div className="flex items-center w-full gap-3 h-8">
                <MapPin size={16} className="text-indigo-400 shrink-0" />
                <input
                  type="text"
                  placeholder="Where are you going?"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleInitialSearch()}
                  className="w-full bg-transparent text-white text-sm outline-none placeholder:text-gray-500 font-medium"
                />
              </div>
            </label>

            {/* Dates Box */}
            <label className="flex-[1.5] flex flex-col items-start px-6 py-2 bg-white/5 rounded-3xl border border-white/10 focus-within:border-indigo-500/50 transition-all group cursor-pointer relative">
              <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-1 group-focus-within:text-indigo-300">Stay Dates</span>
              <div className="flex items-center w-full justify-between h-8 relative">
                <DatePicker
                  selected={startDate}
                  onChange={(dates) => {
                    const [start, end] = dates;
                    setStartDate(start);
                    setEndDate(end);
                  }}
                  startDate={startDate}
                  endDate={endDate}
                  selectsRange
                  minDate={new Date()}
                  placeholderText="Select Check-in and Check-out"
                  className="bg-transparent text-white text-sm outline-none placeholder:text-gray-500 font-medium w-full cursor-pointer"
                  dateFormat="MMM dd, yyyy"
                  onKeyDown={(e) => e.preventDefault()}
                  wrapperClassName="w-full"
                  popperPlacement="bottom"
                  monthsShown={1}
                  popperModifiers={[
                    {
                      name: "offset",
                      options: {
                        offset: [0, 40],
                      },
                    },
                  ]}
                />
                <CalendarDays size={16} className="text-indigo-400 group-hover:scale-110 transition-transform pointer-events-none shrink-0" />
              </div>
            </label>
            
            {/* Rooms Box */}
            <label className="flex-1 flex flex-col items-start px-6 py-2 bg-white/5 rounded-3xl border border-white/10 focus-within:border-indigo-500/50 transition-all group cursor-text">
              <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-1 group-focus-within:text-indigo-300">Rooms</span>
              <div className="flex items-center w-full gap-3 h-8">
                <Bed size={16} className="text-indigo-400 shrink-0" />
                <input
                  type="number"
                  min="1"
                  value={rooms}
                  onChange={(e) => setRooms(e.target.value)}
                  onBlur={() => { if (!rooms || rooms < 1) setRooms(1) }}
                  className="bg-transparent text-white text-sm outline-none placeholder:text-gray-500 font-medium w-full"
                />
              </div>
            </label>

            <button
              onClick={handleInitialSearch}
              disabled={loading}
              className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white font-bold px-12 rounded-3xl transition-all shadow-lg shadow-indigo-600/30 active:scale-95 cursor-pointer border-none py-4 md:py-0 flex items-center gap-2"
            >
              {loading ? 'Searching...' : (<><Search size={16}/> Explore</>)}
            </button>
          </div>
        </div>
        
        {/* Decorative elements */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-600/20 rounded-full blur-[120px] -z-10"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-[120px] -z-10"></div>
      </section>

      {/* Filters Section */}
      {searched && (
        <section className="max-w-6xl mx-auto px-6 mt-12 scroll-mt-24 relative z-10" id="results">
          <div className="glass rounded-[2rem] p-6 flex flex-wrap gap-4 items-center shadow-xl border border-white/40">
            <div className="flex items-center gap-2 mr-4">
              <span className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center">
                <Search size={14} />
              </span>
              <span className="text-sm font-bold text-gray-800 uppercase tracking-wider">Refine</span>
            </div>

            <div className="flex flex-wrap gap-3 flex-1">
              <CustomSelect
                value={priceFilter}
                onChange={(val) => { setPriceFilter(val); setPage(1); }}
                placeholder="Price Range"
                options={[
                  { label: 'All Prices', value: 'all' },
                  { label: 'Under ₹1,500', value: 'under1500' },
                  { label: '₹1,500 – ₹4,000', value: '1500to4000' },
                  { label: 'Above ₹4,000', value: 'above4000' }
                ]}
              />

              <CustomSelect
                value={ratingFilter}
                onChange={(val) => { setRatingFilter(val); setPage(1); }}
                placeholder="All Ratings"
                options={[
                  { label: 'All Ratings', value: 'all' },
                  { label: '⭐ 4.5+', value: '4.5' },
                  { label: '⭐ 4.0+', value: '4.0' },
                  { label: '⭐ 3.5+', value: '3.5' }
                ]}
              />

              <CustomSelect
                value={sortBy}
                onChange={(val) => { setSortBy(val); setPage(1); }}
                placeholder="Sort By"
                options={[
                  { label: 'Default Sort', value: 'default' },
                  { label: 'Price: Low to High', value: 'priceLow' },
                  { label: 'Price: High to Low', value: 'priceHigh' },
                  { label: 'Popularity', value: 'popularity' }
                ]}
              />
            </div>

            {(priceFilter !== 'all' || ratingFilter !== 'all' || sortBy !== 'default' || selectedAmenities.length > 0) && (
              <button
                onClick={resetFilters}
                className="px-4 py-2 bg-red-50 text-red-500 hover:bg-red-100 rounded-xl text-xs font-bold transition-all cursor-pointer border-none ml-auto"
              >
                Reset
              </button>
            )}
          </div>

          {/* Amenities Pills */}
          <div className="mt-4 flex items-center gap-3 overflow-x-auto pb-2 scrollbar-hide">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest whitespace-nowrap">Amenities:</span>
            {amenitiesList.map(amenity => (
              <button
                key={amenity}
                onClick={() => toggleAmenity(amenity)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer border ${
                  selectedAmenities.includes(amenity)
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/20'
                    : 'bg-white text-gray-600 border-gray-100 hover:border-indigo-200'
                }`}
              >
                {amenity}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Results Section */}
      <section className="max-w-6xl mx-auto px-4 py-10 relative z-10">
        {error && <p className="text-center text-red-500 mb-6">{error}</p>}

        {!loading && searched && hotels.length === 0 && !error && (
          <div className="text-center py-20">
            <div className="flex justify-center mb-4"><Map size={64} className="text-gray-300" /></div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">No properties found</h3>
            <p className="text-gray-500">Try adjusting your filters or searching for a different city.</p>
            <button onClick={clearSearch} className="mt-6 text-indigo-600 font-bold hover:underline cursor-pointer bg-transparent border-none">
              Clear all and start over
            </button>
          </div>
        )}

        {!searched && (
          <div className="text-center">
            <p className="text-gray-500 font-medium mb-6 uppercase tracking-widest text-xs">Popular Destinations</p>
            <div className="flex flex-wrap justify-center gap-3">
              {['Surat', 'Mumbai', 'Delhi', 'Bangalore', 'Ahmedabad', 'Jaipur', 'Goa'].map((city) => (
                <button
                  key={city}
                  onClick={() => handleSearchByCity(city)}
                  className="px-6 py-3 bg-white border border-gray-100 rounded-2xl text-sm font-semibold text-gray-700 hover:border-indigo-400 hover:text-indigo-600 hover:shadow-md transition-all cursor-pointer flex items-center gap-2"
                >
                  <MapPin size={13} className="text-indigo-400" />{city}
                </button>
              ))}
            </div>
          </div>
        )}

        {searched && hotels.length > 0 && (
          <div className="flex items-center justify-between mb-8">
            <p className="text-sm text-gray-500">
              Showing <span className="font-bold text-gray-800">{hotels.length}</span> of {totalCount} properties
            </p>
            <button
              onClick={clearSearch}
              className="text-sm text-gray-400 hover:text-red-500 font-medium cursor-pointer bg-transparent border-none flex items-center gap-1 transition-colors"
            >
              <X size={14}/> Clear Search
            </button>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map(n => (
              <div key={n} className="h-[400px] bg-gray-100 rounded-3xl animate-pulse"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {hotels.map((hotel) => (
              <HotelCard key={hotel.id} hotel={hotel} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {searched && totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 mt-16">
            <button
              disabled={page === 1}
              onClick={() => setPage(p => p - 1)}
              className="w-10 h-10 rounded-xl border border-gray-200 flex items-center justify-center hover:border-indigo-500 hover:text-indigo-600 disabled:opacity-30 transition-all cursor-pointer bg-white"
            >
              <ChevronLeft size={16} />
            </button>
            
            {[...Array(totalPages)].map((_, i) => (
              <button
                key={i + 1}
                onClick={() => setPage(i + 1)}
                className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm transition-all cursor-pointer border-none ${
                  page === i + 1 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30' 
                    : 'bg-white text-gray-600 hover:bg-gray-50'
                }`}
              >
                {i + 1}
              </button>
            ))}

            <button
              disabled={page === totalPages}
              onClick={() => setPage(p => p + 1)}
              className="w-10 h-10 rounded-xl border border-gray-200 flex items-center justify-center hover:border-indigo-500 hover:text-indigo-600 disabled:opacity-30 transition-all cursor-pointer bg-white"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </section>
    </>
  )
}

export default Home
