import { useState, useMemo } from 'react'
import HotelCard from '../components/HotelCard'

function Home() {
  const [location, setLocation] = useState('')
  const [hotels, setHotels] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [searched, setSearched] = useState(false)

  const [priceFilter, setPriceFilter] = useState('all')
  const [ratingFilter, setRatingFilter] = useState('all')
  const [availFilter, setAvailFilter] = useState('all')
  const [sortBy, setSortBy] = useState('default')

  const handleSearch = async () => {
    if (!location.trim()) return
    setLoading(true)
    setError('')
    setSearched(true)
    try {
      const res = await fetch(`http://localhost:5136/api/hotels/search?location=${encodeURIComponent(location)}`)
      if (!res.ok) throw new Error()
      setHotels(await res.json())
    } catch {
      setError('Could not connect to server. Make sure the API is running.')
      setHotels([])
    } finally {
      setLoading(false)
    }
  }

  const handleSearchByCity = async (city) => {
    setLoading(true)
    setError('')
    setSearched(true)
    try {
      const res = await fetch(`http://localhost:5136/api/hotels/search?location=${encodeURIComponent(city)}`)
      if (!res.ok) throw new Error()
      setHotels(await res.json())
    } catch {
      setError('Could not connect to server. Make sure the API is running.')
      setHotels([])
    } finally {
      setLoading(false)
    }
  }

  const filteredHotels = useMemo(() => {
    let result = [...hotels]

    // Price filter
    if (priceFilter === 'under1500') result = result.filter(h => h.pricePerNight < 1500)
    else if (priceFilter === '1500to4000') result = result.filter(h => h.pricePerNight >= 1500 && h.pricePerNight <= 4000)
    else if (priceFilter === 'above4000') result = result.filter(h => h.pricePerNight > 4000)

    // Availability filter
    if (availFilter === 'available') result = result.filter(h => h.availableRooms > 0)

    // Rating filter (rating = 4.x based on id)
    if (ratingFilter === '4.5') result = result.filter(h => (4 + ((h.id % 5 + 1) / 10)) >= 4.5)
    else if (ratingFilter === '4.0') result = result.filter(h => (4 + ((h.id % 5 + 1) / 10)) >= 4.0)
    else if (ratingFilter === '3.5') result = result.filter(h => (4 + ((h.id % 5 + 1) / 10)) >= 3.5)

    // Sort
    if (sortBy === 'priceLow') result.sort((a, b) => a.pricePerNight - b.pricePerNight)
    else if (sortBy === 'priceHigh') result.sort((a, b) => b.pricePerNight - a.pricePerNight)
    else if (sortBy === 'popularity') result.sort((a, b) => (b.id % 5 + 1) - (a.id % 5 + 1))

    return result
  }, [hotels, priceFilter, ratingFilter, availFilter, sortBy])

  return (
    <>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-teal-600 to-teal-800 text-white py-20 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-3">Find Your Perfect Stay</h1>
          <p className="text-teal-200 text-lg mb-10">Search hotels by city, price, and availability</p>

          <div className="bg-white rounded-2xl p-3 flex flex-col md:flex-row gap-3 shadow-xl">
            <input
              type="text"
              placeholder="📍 Enter city (e.g. Surat, Mumbai)"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="flex-1 px-4 py-3 text-gray-800 text-sm rounded-xl border border-gray-200 outline-none focus:border-teal-400"
            />
            <input
              type="date"
              className="px-4 py-3 text-gray-500 text-sm rounded-xl border border-gray-200 outline-none focus:border-teal-400"
            />
            <select className="px-4 py-3 text-gray-500 text-sm rounded-xl border border-gray-200 outline-none focus:border-teal-400">
              <option>1 Guest</option>
              <option>2 Guests</option>
              <option>3 Guests</option>
              <option>4+ Guests</option>
            </select>
            <button
              onClick={handleSearch}
              disabled={loading}
              className="bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 text-white font-semibold px-8 py-3 rounded-xl transition-colors cursor-pointer border-none"
            >
              {loading ? 'Searching...' : 'Search'}
            </button>
          </div>
        </div>
      </section>

      {/* Filters Section */}
      {searched && <section className="max-w-6xl mx-auto px-4 mt-8">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 flex flex-wrap gap-4 items-center">
          <span className="text-sm font-semibold text-gray-600">Filters:</span>

          <select
            value={priceFilter}
            onChange={(e) => setPriceFilter(e.target.value)}
            className="text-sm px-4 py-2 rounded-lg border border-gray-200 text-gray-600 outline-none focus:border-teal-400"
          >
            <option value="all">Price Range</option>
            <option value="under1500">Under ₹1,500</option>
            <option value="1500to4000">₹1,500 – ₹4,000</option>
            <option value="above4000">Above ₹4,000</option>
          </select>

          <select
            value={ratingFilter}
            onChange={(e) => setRatingFilter(e.target.value)}
            className="text-sm px-4 py-2 rounded-lg border border-gray-200 text-gray-600 outline-none focus:border-teal-400"
          >
            <option value="all">All Ratings</option>
            <option value="4.5">⭐ 4.5+</option>
            <option value="4.0">⭐ 4.0+</option>
            <option value="3.5">⭐ 3.5+</option>
          </select>

          <select
            value={availFilter}
            onChange={(e) => setAvailFilter(e.target.value)}
            className="text-sm px-4 py-2 rounded-lg border border-gray-200 text-gray-600 outline-none focus:border-teal-400"
          >
            <option value="all">Availability</option>
            <option value="available">Available Only</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="text-sm px-4 py-2 rounded-lg border border-gray-200 text-gray-600 outline-none focus:border-teal-400"
          >
            <option value="default">Sort By</option>
            <option value="priceLow">Price: Low to High</option>
            <option value="priceHigh">Price: High to Low</option>
            <option value="popularity">Popularity</option>
          </select>

          {/* Active filter count badge */}
          {(priceFilter !== 'all' || ratingFilter !== 'all' || availFilter !== 'all' || sortBy !== 'default') && (
            <button
              onClick={() => { setPriceFilter('all'); setRatingFilter('all'); setAvailFilter('all'); setSortBy('default') }}
              className="text-xs text-red-500 hover:text-red-700 cursor-pointer bg-transparent border-none font-medium ml-auto"
            >
              ✕ Clear Filters
            </button>
          )}
        </div>
      </section>}

      {/* Results Section */}
      <section className="max-w-6xl mx-auto px-4 py-10">
        {error && <p className="text-center text-red-500 mb-6">{error}</p>}

        {!loading && searched && hotels.length === 0 && !error && (
          <p className="text-center text-gray-500">No hotels found for "{location}".</p>
        )}

        {!loading && searched && hotels.length > 0 && filteredHotels.length === 0 && (
          <p className="text-center text-gray-500">No hotels match the selected filters.</p>
        )}

        {!searched && (
          <div className="text-center">
            <p className="text-gray-500 font-medium mb-6">Popular Destinations</p>
            <div className="flex flex-wrap justify-center gap-3">
              {['Surat', 'Mumbai', 'Delhi', 'Bangalore', 'Ahmedabad', 'Jaipur', 'Goa'].map((city) => (
                <button
                  key={city}
                  onClick={() => { setLocation(city); handleSearchByCity(city) }}
                  className="px-5 py-2.5 bg-white border border-gray-200 rounded-full text-sm font-medium text-gray-700 hover:border-teal-500 hover:text-teal-600 hover:shadow-sm transition-all cursor-pointer"
                >
                  📍 {city}
                </button>
              ))}
            </div>
          </div>
        )}

        {searched && (
          <div className="flex items-center justify-between mb-4">
            {hotels.length > 0 && (
              <p className="text-sm text-gray-500">
                Showing <span className="font-semibold text-gray-800">{filteredHotels.length}</span> of {hotels.length} hotels
              </p>
            )}
            <button
              onClick={() => { setLocation(''); setHotels([]); setSearched(false); setError(''); setPriceFilter('all'); setRatingFilter('all'); setAvailFilter('all'); setSortBy('default') }}
              className="text-sm text-teal-600 hover:text-teal-800 font-medium cursor-pointer bg-transparent border-none ml-auto"
            >
              ✕ Clear Search
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredHotels.map((hotel) => (
            <HotelCard key={hotel.id} hotel={hotel} />
          ))}
        </div>
      </section>
    </>
  )
}

export default Home
