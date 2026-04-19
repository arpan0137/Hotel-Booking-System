import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const handleLogout = () => {
    logout()
    navigate('/')
    setMenuOpen(false)
  }

  const navLinks = []
  navLinks.push({ label: 'Home', to: '/' })

  if (user) {
    if (user.role === 'user') {
      navLinks.push({ label: 'Bookings', to: '/bookings' })
    }
    if (user.role === 'hotel_admin') {
      navLinks.push({ label: 'My Hotels', to: '/hotel-admin' })
    }
    if (user.role === 'super_admin') {
      navLinks.push({ label: 'Admin Panel', to: '/admin' })
    }
  }

  if (!user) {
    navLinks.push({ label: 'List Your Property', to: '/register-hotel-admin' })
    navLinks.push({ label: 'Login', to: '/login' })
    navLinks.push({ label: 'Register', to: '/register' })
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white shadow-sm border-b border-gray-100">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">

        <Link to="/" className="flex items-center gap-2 text-teal-600 font-bold text-xl no-underline">
          🏨 <span>HotelBook</span>
        </Link>

        {/* Desktop */}
        <div className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              className={`text-sm font-medium no-underline transition-colors ${
                location.pathname === link.to
                  ? 'text-teal-600'
                  : 'text-gray-600 hover:text-teal-600'
              }`}
            >
              {link.label}
            </Link>
          ))}

          {user && (
            <div className="flex items-center gap-4 ml-2">
              <span className="text-sm text-gray-500">
                Hi, <span className="font-medium text-gray-800">{user.name}</span>
                <span className="ml-1 text-xs bg-teal-100 text-teal-700 px-2 py-0.5 rounded-full">{user.role.replace('_', ' ')}</span>
              </span>
              <button
                onClick={handleLogout}
                className="text-sm font-medium text-red-500 hover:text-red-700 cursor-pointer bg-transparent border-none"
              >
                Logout
              </button>
            </div>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          className="md:hidden flex flex-col gap-1.5 p-2 cursor-pointer bg-transparent border-none"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span className="block w-6 h-0.5 bg-gray-600"></span>
          <span className="block w-6 h-0.5 bg-gray-600"></span>
          <span className="block w-6 h-0.5 bg-gray-600"></span>
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 px-4 pb-4">
          <ul className="list-none m-0 p-0 flex flex-col gap-3 pt-3">
            {navLinks.map((link) => (
              <li key={link.label}>
                <Link
                  to={link.to}
                  className="text-sm font-medium text-gray-700 hover:text-teal-600 no-underline"
                  onClick={() => setMenuOpen(false)}
                >
                  {link.label}
                </Link>
              </li>
            ))}
            {user && (
              <>
                <li className="text-sm text-gray-500">
                  Logged in as <span className="font-medium">{user.name}</span>
                </li>
                <li>
                  <button onClick={handleLogout} className="text-sm font-medium text-red-500 cursor-pointer bg-transparent border-none p-0">
                    Logout
                  </button>
                </li>
              </>
            )}
          </ul>
        </div>
      )}
    </nav>
  )
}

export default Navbar
