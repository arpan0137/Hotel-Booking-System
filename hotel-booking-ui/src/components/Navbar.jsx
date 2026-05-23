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
    <nav className="fixed top-0 left-0 right-0 z-[999] glass border-b border-white/20">
      <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">

        <Link to="/" className="flex items-center gap-2 group no-underline">
          <span className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white text-xl shadow-lg shadow-indigo-200 group-hover:scale-110 transition-transform">
            🏨
          </span>
          <span className="text-gray-900 font-bold text-2xl tracking-tight">
            Hotel<span className="text-indigo-600">Lux</span>
          </span>
        </Link>

        {/* Desktop */}
        <div className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              className={`text-sm font-semibold no-underline transition-all hover:translate-y-[-1px] ${
                location.pathname === link.to
                  ? 'text-indigo-600 bg-indigo-50/50 px-4 py-2 rounded-full'
                  : 'text-gray-600 hover:text-indigo-600 px-4 py-2'
              }`}
            >
              {link.label}
            </Link>
          ))}

          {user && (
            <div className="flex items-center gap-4 ml-2">
              <span className="text-sm text-gray-500">
                Hi, <span className="font-semibold text-gray-800">{user.name}</span>
                <span className="ml-2 text-[10px] uppercase font-bold bg-indigo-100 text-indigo-700 px-2.5 py-1 rounded-md tracking-wider">
                  {user.role.replace('_', ' ')}
                </span>
              </span>
              <button
                onClick={handleLogout}
                className="text-sm font-bold text-gray-400 hover:text-red-500 transition-colors cursor-pointer bg-transparent border-none"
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
