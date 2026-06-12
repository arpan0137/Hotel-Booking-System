import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  Hotel, House, Calendar, LayoutDashboard, LogOut,
  Menu, X, User, ChevronRight, Building2
} from 'lucide-react'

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
  navLinks.push({ label: 'Home', to: '/', icon: House })

  if (user) {
    if (user.role === 'user') {
      navLinks.push({ label: 'Bookings', to: '/bookings', icon: Calendar })
    }
    if (user.role === 'hotel_admin') {
      navLinks.push({ label: 'My Hotels', to: '/hotel-admin', icon: LayoutDashboard })
    }
    if (user.role === 'super_admin') {
      navLinks.push({ label: 'Admin Panel', to: '/admin', icon: LayoutDashboard })
    }
  }

  if (!user) {
    navLinks.push({ label: 'List Your Property', to: '/register-hotel-admin', icon: Building2 })
    navLinks.push({ label: 'Login', to: '/login', icon: User })
    navLinks.push({ label: 'Register', to: '/register', icon: ChevronRight })
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-[999] glass border-b border-white/20">
      <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">

        <Link to="/" className="flex items-center gap-2 group no-underline">
          <span className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200 group-hover:scale-110 transition-transform">
            <Hotel size={20} />
          </span>
          <span className="text-gray-900 font-bold text-2xl tracking-tight">
            Hotel<span className="text-indigo-600">Lux</span>
          </span>
        </Link>

        {/* Desktop */}
        <div className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => {
            const Icon = link.icon
            return (
              <Link
                key={link.label}
                to={link.to}
                className={`text-sm font-semibold no-underline transition-all hover:translate-y-[-1px] flex items-center gap-1.5 ${
                  location.pathname === link.to
                    ? 'text-indigo-600 bg-indigo-50/50 px-4 py-2 rounded-full'
                    : 'text-gray-600 hover:text-indigo-600 px-4 py-2'
                }`}
              >
                <Icon size={14} />
                {link.label}
              </Link>
            )
          })}

          {user && (
            <div className="flex items-center gap-4 ml-2">
              <span className="text-sm text-gray-500 flex items-center gap-1.5">
                <User size={14} className="text-gray-400" />
                Hi, <span className="font-semibold text-gray-800">{user.name}</span>
                <span className="ml-2 text-[10px] uppercase font-bold bg-indigo-100 text-indigo-700 px-2.5 py-1 rounded-md tracking-wider">
                  {user.role.replace('_', ' ')}
                </span>
              </span>
              <button
                onClick={handleLogout}
                className="text-sm font-bold text-gray-400 hover:text-red-500 transition-colors cursor-pointer bg-transparent border-none flex items-center gap-1.5"
              >
                <LogOut size={14} />
                Logout
              </button>
            </div>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          className="md:hidden p-2 cursor-pointer bg-transparent border-none text-gray-600"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 px-4 pb-4">
          <ul className="list-none m-0 p-0 flex flex-col gap-3 pt-3">
            {navLinks.map((link) => {
              const Icon = link.icon
              return (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="text-sm font-medium text-gray-700 hover:text-indigo-600 no-underline flex items-center gap-2"
                    onClick={() => setMenuOpen(false)}
                  >
                    <Icon size={14} />
                    {link.label}
                  </Link>
                </li>
              )
            })}
            {user && (
              <>
                <li className="text-sm text-gray-500 flex items-center gap-1.5">
                  <User size={13} />
                  Logged in as <span className="font-medium">{user.name}</span>
                </li>
                <li>
                  <button onClick={handleLogout} className="text-sm font-medium text-red-500 cursor-pointer bg-transparent border-none p-0 flex items-center gap-1.5">
                    <LogOut size={13} />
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
