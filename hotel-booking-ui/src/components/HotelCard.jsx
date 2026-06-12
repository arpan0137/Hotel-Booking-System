import { useNavigate } from 'react-router-dom'
import { MapPin, Star, ArrowRight, IndianRupee } from 'lucide-react'

function HotelCard({ hotel }) {
  const navigate = useNavigate()
  const fallbackImage = `https://picsum.photos/seed/${hotel.id}/400/300`

  return (
    <div className="group bg-white rounded-[2rem] shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 overflow-hidden border border-gray-100 flex flex-col">
      {/* Image Container */}
      <div
        onClick={() => navigate(`/hotels/${hotel.id}`)}
        className="relative h-64 overflow-hidden cursor-pointer"
      >
        <img
          src={hotel.imageUrl || fallbackImage}
          alt={hotel.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          onError={(e) => { e.target.src = fallbackImage }}
        />
        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full shadow-sm flex items-center gap-1">
          <Star size={12} className="text-yellow-500 fill-yellow-500" />
          <span className="text-gray-900 font-bold text-xs">{hotel.rating?.toFixed(1) ?? '4.0'}</span>
        </div>
        <div className="absolute bottom-4 left-4">
          <span className="bg-indigo-600 text-white text-[10px] font-bold px-3 py-1 rounded-lg uppercase tracking-wider shadow-lg flex items-center gap-1">
            <MapPin size={10} />
            {hotel.location}
          </span>
        </div>
      </div>

      <div className="p-6 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-2">
          <h2 className="text-xl font-bold text-gray-900 leading-tight group-hover:text-indigo-600 transition-colors">
            {hotel.name}
          </h2>
        </div>

        <p className="text-gray-500 text-sm mb-6 line-clamp-2 font-light">
          {hotel.description || 'Experience a world-class stay with premium amenities and exceptional service.'}
        </p>

        <div className="mt-auto pt-6 border-t border-gray-50 flex items-center justify-between">
          <div className="flex items-center gap-0.5">
            <IndianRupee size={18} className="text-gray-900 font-bold" />
            <span className="text-2xl font-bold text-gray-900">{hotel.pricePerNight.toLocaleString()}</span>
            <span className="text-gray-400 text-xs font-light ml-1">/ night</span>
          </div>
          <button
            onClick={() => navigate(`/hotels/${hotel.id}`)}
            className="w-12 h-12 bg-gray-900 text-white rounded-2xl flex items-center justify-center hover:bg-indigo-600 transition-all shadow-lg active:scale-90 cursor-pointer border-none"
            title="View Details"
          >
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  )
}

export default HotelCard
