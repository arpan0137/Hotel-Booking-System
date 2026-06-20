import { Link } from 'react-router-dom'
import { Hotel, MapPin, Phone, Mail } from 'lucide-react'

// Custom SVG Brand Icons since they were removed in lucide-react v1.0+
const Instagram = ({ size = 24, ...props }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
)

const Twitter = ({ size = 24, ...props }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
  </svg>
)

const Linkedin = ({ size = 24, ...props }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </svg>
)

function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer
      style={{
        background: '#131210',
        color: '#9C9590',
        marginTop: 'auto'
      }}
    >
      {/* Main Footer */}
      <div className="container-xl py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-8">

          {/* Brand Column */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-3 no-underline group mb-5" aria-label="HotelLux Home">
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center"
                style={{ background: 'var(--color-primary)' }}
              >
                <Hotel size={18} color="white" />
              </div>
              <span className="font-heading font-semibold text-xl tracking-tight text-white">
                Hotel<span style={{ color: 'var(--color-gold-light)' }}>Lux</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed mb-6 max-w-xs" style={{ color: '#9C9590' }}>
              Discover and book premium hotels across India. Curated stays for discerning travelers who expect the very best.
            </p>
            {/* Social Links */}
            <div className="flex items-center gap-3">
              {[
                { icon: Instagram, label: 'Instagram' },
                { icon: Twitter, label: 'Twitter' },
                { icon: Linkedin, label: 'LinkedIn' }
              ].map(({ icon: Icon, label }) => (
                <button
                  key={label}
                  aria-label={label}
                  className="w-9 h-9 rounded-lg flex items-center justify-center transition-all cursor-pointer border-none"
                  style={{ background: '#1E1C19', color: '#9C9590' }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = 'var(--color-primary)'
                    e.currentTarget.style.color = 'white'
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = '#1E1C19'
                    e.currentTarget.style.color = '#9C9590'
                  }}
                >
                  <Icon size={15} />
                </button>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-label mb-5" style={{ color: '#6B6560' }}>Explore</h4>
            <ul className="flex flex-col gap-3">
              {[
                { label: 'Home', to: '/' },
                { label: 'My Bookings', to: '/bookings' },
                { label: 'List Your Property', to: '/register-hotel-admin' },
              ].map(({ label, to }) => (
                <li key={label}>
                  <Link
                    to={to}
                    className="text-sm no-underline transition-colors duration-150"
                    style={{ color: '#9C9590' }}
                    onMouseEnter={e => e.currentTarget.style.color = '#F0C96A'}
                    onMouseLeave={e => e.currentTarget.style.color = '#9C9590'}
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-label mb-5" style={{ color: '#6B6560' }}>Company</h4>
            <ul className="flex flex-col gap-3">
              <li>
                <Link
                  to="/about"
                  className="text-sm no-underline transition-colors duration-150"
                  style={{ color: '#9C9590' }}
                  onMouseEnter={e => e.currentTarget.style.color = '#F0C96A'}
                  onMouseLeave={e => e.currentTarget.style.color = '#9C9590'}
                >
                  About Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-label mb-5" style={{ color: '#6B6560' }}>Support</h4>
            <ul className="flex flex-col gap-3 mb-6">
              <li>
                <Link
                  to="/cancellation-policy"
                  className="text-sm no-underline transition-colors duration-150"
                  style={{ color: '#9C9590' }}
                  onMouseEnter={e => e.currentTarget.style.color = '#F0C96A'}
                  onMouseLeave={e => e.currentTarget.style.color = '#9C9590'}
                >
                  Cancellation Policy
                </Link>
              </li>
              <li>
                <Link
                  to="/commission-policy"
                  className="text-sm no-underline transition-colors duration-150"
                  style={{ color: '#9C9590' }}
                  onMouseEnter={e => e.currentTarget.style.color = '#F0C96A'}
                  onMouseLeave={e => e.currentTarget.style.color = '#9C9590'}
                >
                  Commission Policy
                </Link>
              </li>
            </ul>
            {/* Contact */}
            <div className="flex flex-col gap-2">
              <a
                href="mailto:support@hotellux.in"
                className="flex items-center gap-2 text-xs no-underline transition-colors"
                style={{ color: '#6B6560' }}
              >
                <Mail size={12} />
                support@hotellux.in
              </a>
              <div className="flex items-center gap-2 text-xs" style={{ color: '#6B6560' }}>
                <Phone size={12} />
                +91 98000 00000
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t" style={{ borderColor: '#1E1C19' }}>
        <div className="container-xl py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs" style={{ color: '#4A4540' }}>
            © {currentYear} HotelLux India Pvt. Ltd. All rights reserved.
          </p>
          <div className="flex items-center gap-1 text-xs" style={{ color: '#4A4540' }}>
            <MapPin size={11} />
            Made with care in India
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
