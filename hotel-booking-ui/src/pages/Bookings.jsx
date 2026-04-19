const dummyBookings = [
  { id: 1, hotel: 'Hotel Royal', location: 'Surat', checkIn: '2026-04-10', checkOut: '2026-04-13', status: 'Confirmed', price: 7500 },
  { id: 2, hotel: 'Sea View Resort', location: 'Mumbai', checkIn: '2026-05-01', checkOut: '2026-05-03', status: 'Pending', price: 11000 },
  { id: 3, hotel: 'Heritage Hotel', location: 'Delhi', checkIn: '2026-03-15', checkOut: '2026-03-17', status: 'Completed', price: 7000 },
]

const statusColor = {
  Confirmed: 'bg-green-100 text-green-700',
  Pending: 'bg-yellow-100 text-yellow-700',
  Completed: 'bg-gray-100 text-gray-600',
}

function Bookings() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">My Bookings</h1>
      <p className="text-gray-500 text-sm mb-8">Your hotel booking history</p>

      <div className="flex flex-col gap-4">
        {dummyBookings.map((b) => (
          <div key={b.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="font-bold text-gray-900 text-base">{b.hotel}</h2>
              <p className="text-sm text-gray-500">📍 {b.location}</p>
              <p className="text-sm text-gray-500 mt-1">
                {b.checkIn} → {b.checkOut}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-teal-600 font-bold text-base">₹{b.price.toLocaleString()}</span>
              <span className={`text-xs font-semibold px-3 py-1 rounded-full ${statusColor[b.status]}`}>
                {b.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Bookings
