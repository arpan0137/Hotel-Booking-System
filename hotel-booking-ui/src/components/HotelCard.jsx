import { useNavigate } from 'react-router-dom'

function HotelCard({ hotel }) {
  const navigate = useNavigate()
  const fallbackImage = `https://picsum.photos/seed/${hotel.id}/400/300`

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg hover:-translate-y-1 transition-all duration-200">

      {/* Image */}
      <img
        src={hotel.imageUrl || fallbackImage}
        alt={hotel.name}
        className="w-full h-44 object-cover"
        onError={(e) => { e.target.src = fallbackImage }}
      />

      <div className="p-5">
        {/* Name & Rating */}
        <div className="flex items-start justify-between mb-1">
          <h2 className="text-base font-bold text-gray-900 leading-snug">{hotel.name}</h2>
          <span className="text-yellow-500 text-sm font-medium ml-2 whitespace-nowrap">⭐ {hotel.rating?.toFixed(1) ?? '4.0'}</span>
        </div>

        {/* Location */}
        <p className="text-sm text-gray-500 mb-4">📍 {hotel.location}</p>

        {/* Price & Availability */}
        <div className="flex items-center justify-between mb-4">
          <span className="text-teal-600 font-bold text-base">
            ₹{hotel.pricePerNight.toLocaleString()}<span className="text-gray-400 font-normal text-sm"> / night</span>
          </span>
          <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
            hotel.availableRooms > 0
              ? 'bg-green-100 text-green-700'
              : 'bg-red-100 text-red-600'
          }`}>
            {hotel.availableRooms > 0 ? `${hotel.availableRooms} rooms left` : 'Sold Out'}
          </span>
        </div>

        {/* CTA */}
        <button
          onClick={() => navigate(`/hotels/${hotel.id}`, { state: { hotel } })}
          className="w-full bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold py-2.5 rounded-xl transition-colors cursor-pointer border-none"
        >
          View Details
        </button>
      </div>
    </div>
  )
}

export default HotelCard
