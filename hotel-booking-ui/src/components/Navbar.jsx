import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  Hotel, Calendar, LayoutDashboard, LogOut,
  Menu, X, ChevronDown, Shield, Building2, Home,
  BarChart2, FileText, BadgePercent
} from 'lucide-react'

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
    setProfileOpen(false)
  }, [location.pathname])

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const isActive = (path) => location.pathname === path

  const roleLabel = user?.role === 'hotel_admin' ? 'Hotel Admin'
    : user?.role === 'super_admin' ? 'Super Admin'
    : 'Member'

  const roleColor = user?.role === 'super_admin' ? 'badge-gold'
    : user?.role === 'hotel_admin' ? 'badge-primary'
    : 'badge-confirmed'

  return (
    <nav
      className={`navbar ${scrolled ? 'scrolled' : ''}`}
      role="navigation"
      aria-label="Main navigation"
    >
      <div className="container-xl">
        <div className="flex items-center justify-between h-[72px]">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 no-underline group" aria-label="HotelLux Home">
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center transition-transform duration-200 group-hover:scale-105"
              style={{ background: 'var(--color-primary)' }}
            >
              <Hotel size={18} color="white" />
            </div>
            <span className="font-heading font-semibold text-xl tracking-tight" style={{ color: 'var(--color-text-primary)' }}>
              Hotel<span style={{ color: 'var(--color-primary)' }}>Lux</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">

            {/* Guest links */}
            {!user && (
              <>
                <NavLink to="/" active={isActive('/')} icon={<Home size={14} />}>Home</NavLink>
                <NavLink to="/register-hotel-admin" active={isActive('/register-hotel-admin')} icon={<Building2 size={14} />}>
                  List Property
                </NavLink>
              </>
            )}

            {/* User links */}
            {user?.role === 'user' && (
              <>
                <NavLink to="/" active={isActive('/')} icon={<Home size={14} />}>Home</NavLink>
                <NavLink to="/bookings" active={isActive('/bookings')} icon={<Calendar size={14} />}>My Bookings</NavLink>
              </>
            )}

            {/* Hotel Admin links */}
            {user?.role === 'hotel_admin' && (
              <>
                <NavLink to="/" active={isActive('/')} icon={<Home size={14} />}>Home</NavLink>
                <NavLink to="/hotel-admin" active={isActive('/hotel-admin')} icon={<LayoutDashboard size={14} />}>Dashboard</NavLink>
                <NavLink to="/reports" active={isActive('/reports')} icon={<FileText size={14} />}>Reports</NavLink>
              </>
            )}

            {/* Super Admin links */}
            {user?.role === 'super_admin' && (
              <>
                <NavLink to="/" active={isActive('/')} icon={<Home size={14} />}>Home</NavLink>
                <NavLink to="/admin" active={isActive('/admin')} icon={<Shield size={14} />}>Admin Panel</NavLink>
                <NavLink to="/admin/analytics" active={isActive('/admin/analytics')} icon={<BarChart2 size={14} />}>Analytics</NavLink>
                <NavLink to="/admin/commission" active={isActive('/admin/commission')} icon={<BadgePercent size={14} />}>Commission</NavLink>
                <NavLink to="/reports" active={isActive('/reports')} icon={<FileText size={14} />}>Reports</NavLink>
              </>
            )}
          </div>

          {/* Desktop Right: Auth Buttons or Profile */}
          <div className="hidden md:flex items-center gap-3">
            {!user ? (
              <>
                <Link
                  to="/login"
                  className="btn btn-ghost text-sm"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="btn btn-primary btn-sm"
                >
                  Get Started
                </Link>
              </>
            ) : (
              <div className="relative">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg transition-all duration-150 cursor-pointer border-none"
                  style={{ background: profileOpen ? 'var(--color-bg-alt)' : 'transparent' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--color-bg-alt)'}
                  onMouseLeave={e => e.currentTarget.style.background = profileOpen ? 'var(--color-bg-alt)' : 'transparent'}
                  aria-expanded={profileOpen}
                  aria-haspopup="true"
                >
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center font-semibold text-xs text-white"
                    style={{ background: 'var(--color-primary)' }}
                  >
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-semibold leading-tight" style={{ color: 'var(--color-text-primary)' }}>
                      {user.name.split(' ')[0]}
                    </p>
                    <p className="text-[10px] font-semibold uppercase tracking-wide" style={{ color: 'var(--color-text-muted)' }}>
                      {roleLabel}
                    </p>
                  </div>
                  <ChevronDown
                    size={14}
                    className={`transition-transform duration-200 ${profileOpen ? 'rotate-180' : ''}`}
                    style={{ color: 'var(--color-text-muted)' }}
                  />
                </button>

                {/* Dropdown */}
                {profileOpen && (
                  <div
                    className="absolute right-0 top-full mt-2 w-52 rounded-xl border overflow-hidden"
                    style={{
                      background: 'var(--color-surface)',
                      borderColor: 'var(--color-border)',
                      boxShadow: 'var(--shadow-xl)',
                      zIndex: 1000
                    }}
                  >
                    <div className="px-4 py-3 border-b" style={{ borderColor: 'var(--color-border-subtle)' }}>
                      <p className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>{user.name}</p>
                      <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-muted)' }}>{user.email}</p>
                    </div>
                    <div className="p-1.5">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium cursor-pointer border-none transition-colors text-left"
                        style={{ color: '#DC2626', background: 'transparent' }}
                        onMouseEnter={e => e.currentTarget.style.background = '#FEF2F2'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                      >
                        <LogOut size={14} />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            className="md:hidden p-2 rounded-lg cursor-pointer border-none"
            style={{ background: 'transparent', color: 'var(--color-text-secondary)' }}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div
          className="md:hidden border-t"
          style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)' }}
        >
          <div className="container-xl py-4 flex flex-col gap-1">
            <MobileNavLink to="/" active={isActive('/')} onClick={() => setMenuOpen(false)}>Home</MobileNavLink>

            {!user && (
              <>
                <MobileNavLink to="/register-hotel-admin" active={isActive('/register-hotel-admin')} onClick={() => setMenuOpen(false)}>
                  List Your Property
                </MobileNavLink>
                <div className="pt-2 pb-1 flex flex-col gap-2">
                  <Link to="/login" onClick={() => setMenuOpen(false)} className="btn btn-outline w-full justify-center text-sm">Sign In</Link>
                  <Link to="/register" onClick={() => setMenuOpen(false)} className="btn btn-primary w-full justify-center text-sm">Get Started</Link>
                </div>
              </>
            )}

            {user?.role === 'user' && (
              <MobileNavLink to="/bookings" active={isActive('/bookings')} onClick={() => setMenuOpen(false)}>
                My Bookings
              </MobileNavLink>
            )}

            {user?.role === 'hotel_admin' && (
              <>
                <MobileNavLink to="/hotel-admin" active={isActive('/hotel-admin')} onClick={() => setMenuOpen(false)}>Dashboard</MobileNavLink>
                <MobileNavLink to="/reports" active={isActive('/reports')} onClick={() => setMenuOpen(false)}>Reports</MobileNavLink>
              </>
            )}

            {user?.role === 'super_admin' && (
              <>
                <MobileNavLink to="/admin" active={isActive('/admin')} onClick={() => setMenuOpen(false)}>Admin Panel</MobileNavLink>
                <MobileNavLink to="/admin/analytics" active={isActive('/admin/analytics')} onClick={() => setMenuOpen(false)}>Analytics</MobileNavLink>
                <MobileNavLink to="/admin/commission" active={isActive('/admin/commission')} onClick={() => setMenuOpen(false)}>Commission</MobileNavLink>
                <MobileNavLink to="/reports" active={isActive('/reports')} onClick={() => setMenuOpen(false)}>Reports</MobileNavLink>
              </>
            )}

            {user && (
              <div className="mt-3 pt-3 border-t" style={{ borderColor: 'var(--color-border)' }}>
                <div className="flex items-center gap-3 px-3 py-2 mb-2">
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center text-white font-semibold text-sm shrink-0"
                    style={{ background: 'var(--color-primary)' }}
                  >
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>{user.name}</p>
                    <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{roleLabel}</p>
                  </div>
                </div>
                <button
                  onClick={() => { handleLogout(); setMenuOpen(false) }}
                  className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium cursor-pointer border-none transition-colors"
                  style={{ color: '#DC2626', background: '#FEF2F2' }}
                >
                  <LogOut size={14} /> Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}

function NavLink({ to, active, icon, children }) {
  return (
    <Link
      to={to}
      className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium no-underline transition-all duration-150"
      style={{
        color: active ? 'var(--color-primary)' : 'var(--color-text-secondary)',
        background: active ? '#EEF2FF' : 'transparent',
        fontWeight: active ? '600' : '500'
      }}
      onMouseEnter={e => {
        if (!active) {
          e.currentTarget.style.color = 'var(--color-primary)'
          e.currentTarget.style.background = '#F5F7FF'
        }
      }}
      onMouseLeave={e => {
        if (!active) {
          e.currentTarget.style.color = 'var(--color-text-secondary)'
          e.currentTarget.style.background = 'transparent'
        }
      }}
    >
      {icon}
      {children}
    </Link>
  )
}

function MobileNavLink({ to, active, onClick, children }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className="px-3 py-2.5 rounded-lg text-sm font-medium no-underline transition-colors"
      style={{
        color: active ? 'var(--color-primary)' : 'var(--color-text-secondary)',
        background: active ? '#EEF2FF' : 'transparent',
        fontWeight: active ? '600' : '500'
      }}
    >
      {children}
    </Link>
  )
}

export default Navbar
