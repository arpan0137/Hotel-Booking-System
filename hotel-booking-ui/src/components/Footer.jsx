import { Link } from 'react-router-dom'
import { Building2 } from 'lucide-react'

function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 pt-10 pb-6 mt-16">
      <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8">

        {/* Brand */}
        <div>
          <h3 className="text-white font-bold text-lg mb-2 flex items-center gap-2"><Building2 size={20} className="text-indigo-400" /> HotelBook</h3>
          <p className="text-sm text-gray-400">Find and book your perfect stay anywhere in India.</p>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="text-white font-semibold mb-3">Quick Links</h4>
          <ul className="list-none p-0 m-0 flex flex-col gap-2 text-sm">
            <li><Link to="/" className="text-gray-400 hover:text-white no-underline">Home</Link></li>
            <li><Link to="/bookings" className="text-gray-400 hover:text-white no-underline">Bookings</Link></li>
            <li><Link to="/login" className="text-gray-400 hover:text-white no-underline">Login</Link></li>
            <li><Link to="/register" className="text-gray-400 hover:text-white no-underline">Register</Link></li>
          </ul>
        </div>

        {/* Info */}
        <div>
          <h4 className="text-white font-semibold mb-3">Info</h4>
          <ul className="list-none p-0 m-0 flex flex-col gap-2 text-sm">
            <li><span className="text-gray-400 cursor-pointer hover:text-white">About</span></li>
            <li><span className="text-gray-400 cursor-pointer hover:text-white">Contact</span></li>
            <li><span className="text-gray-400 cursor-pointer hover:text-white">Terms & Conditions</span></li>
          </ul>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 mt-8 pt-6 border-t border-gray-700 text-center text-sm text-gray-500">
        © 2026 Hotel Booking System. All rights reserved.
      </div>
    </footer>
  )
}

export default Footer
