import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

function HotelDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [hotel, setHotel] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchHotel = async () => {
      try {
        const res = await fetch(`http://localhost:5136/api/hotels/${id}`)
        if (!res.ok) throw new Error('Hotel not found')
        setHotel(await res.json())
      } catch {
        setError('Hotel not found or server unavailable.')
      } finally {
        setLoading(false)
      }
    }
    fetchHotel()
  }, [id])

  if (loading) {
    return (
      <div className="text-center py-20">
        <div className="inline-block w-8 h-8 border-4 border-teal-200 border-t-teal-600 rounded-full animate-spin"></div>
        <p className="text-gray-500 mt-3 text-sm">Loading hotel details...</p>
      </div>
    )
  }

  if (error || !hotel) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500 mb-4">{error || 'Hotel not found.'}</p>
        <button
          onClick={() => navigate('/')}
          className="text-teal-600 underline cursor-pointer border-none bg-transparent"
        >
          Go back to search
        </button>
      </div>
    )
  }

  const fallbackImage = `https://picsum.photos/seed/${hotel.id}/800/400`

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      {/* Back */}
      <button
        onClick={() => navigate(-1)}
        className="text-sm text-teal-600 hover:underline mb-6 cursor-pointer bg-transparent border-none p-0"
      >
        ← Back to results
      </button>

      {/* Hero Image */}
      <img
        src={hotel.imageUrl || fallbackImage}
        alt={hotel.name}
        className="w-full h-64 object-cover rounded-2xl mb-6"
        onError={(e) => { e.target.src = fallbackImage }}
      />

      {/* Main Card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-2">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{hotel.name}</h1>
            <p className="text-gray-500 mt-1">
              {'⭐'.repeat(hotel.starCategory)} {hotel.starCategory}-Star Hotel
            </p>
          </div>
          <div className="text-right">
            <span className="text-yellow-500 font-semibold text-lg">
              ⭐ {hotel.rating.toFixed(1)}
            </span>
            <p className="text-xs text-gray-400">{hotel.reviewCount} reviews</p>
          </div>
        </div>

        <p className="text-gray-500 mb-4">📍 {hotel.location}</p>

        {/* Description */}
        {hotel.description && (
          <p className="text-gray-600 text-sm leading-relaxed mb-6">{hotel.description}</p>
        )}

        {/* Amenities */}
        {hotel.amenities && hotel.amenities.length > 0 && (
          <div className="mb-6">
            <h3 className="font-semibold text-gray-800 mb-3">Amenities</h3>
            <div className="flex flex-wrap gap-2">
              {hotel.amenities.map((a) => (
                <span key={a} className="text-xs bg-teal-50 text-teal-700 px-3 py-1 rounded-full border border-teal-100">
                  {a}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Price & Availability */}
        <div className="flex items-center justify-between py-4 border-t border-gray-100">
          <div>
            <span className="text-2xl font-bold text-teal-600">₹{hotel.pricePerNight.toLocaleString()}</span>
            <span className="text-gray-400 text-sm"> / night</span>
          </div>
          <span className={`text-sm font-semibold px-3 py-1 rounded-full ${
            hotel.availableRooms > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'
          }`}>
            {hotel.availableRooms > 0 ? `${hotel.availableRooms} rooms available` : 'Sold Out'}
          </span>
        </div>

        {/* CTA */}
        <button
          disabled={hotel.availableRooms === 0}
          className="w-full mt-4 bg-teal-600 hover:bg-teal-700 disabled:bg-gray-300 text-white font-semibold py-3 rounded-xl transition-colors cursor-pointer border-none"
        >
          {hotel.availableRooms > 0 ? 'Book Now' : 'Sold Out'}
        </button>
      </div>
    </div>
  )
}

export default HotelDetails
