import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import PasswordInput from '../components/PasswordInput'
import { Hotel, CheckCircle2, ArrowRight } from 'lucide-react'

const PERKS = [
  'Instant booking confirmation',
  'Best rate guarantee',
  'Free cancellation on most hotels',
  'Earn loyalty rewards',
]

function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (password !== confirmPassword) { toast.error('Passwords do not match.'); return }
    setLoading(true)
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      })
      const data = await res.json()
      if (!res.ok) { toast.error(data.message || 'Registration failed.'); return }
      toast.success('Account created! Please sign in.')
      navigate('/login')
    } catch {
      toast.error('Could not connect to server.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex page-enter" style={{ background: 'var(--color-bg)', minHeight: 'calc(100vh - 72px)' }}>

      {/* Left Panel */}
      <div
        className="hidden lg:flex lg:w-[45%] flex-col justify-between p-14 relative overflow-hidden"
        style={{ background: 'var(--color-primary)' }}
      >
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
          }}
          aria-hidden="true"
        />
        <div
          className="absolute bottom-0 right-0 w-72 h-72 rounded-full opacity-10 pointer-events-none"
          style={{ background: 'var(--color-gold)', filter: 'blur(80px)', transform: 'translate(30%, 30%)' }}
          aria-hidden="true"
        />

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
            <Hotel size={20} color="white" />
          </div>
          <span className="font-heading text-2xl font-semibold text-white tracking-tight">HotelLux</span>
        </div>

        <div>
          <h2 className="font-heading text-3xl text-white font-semibold mb-3 leading-tight">
            Join discerning travelers who trust HotelLux
          </h2>
          <p className="text-white/70 text-sm mb-8 leading-relaxed">
            Create your free account and unlock exclusive access to premium hotels, members-only rates, and a seamless booking experience.
          </p>
          <ul className="flex flex-col gap-3">
            {PERKS.map(perk => (
              <li key={perk} className="flex items-center gap-3">
                <CheckCircle2 size={16} style={{ color: 'var(--color-gold-light)', flexShrink: 0 }} />
                <span className="text-white/85 text-sm">{perk}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-white/40 text-xs">
          By registering, you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>

      {/* Right Panel — Form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'var(--color-primary)' }}>
              <Hotel size={16} color="white" />
            </div>
            <span className="font-heading text-xl font-semibold" style={{ color: 'var(--color-text-primary)' }}>HotelLux</span>
          </div>

          <h1 className="font-heading mb-1" style={{ fontSize: '2rem', fontWeight: '600', color: 'var(--color-text-primary)', lineHeight: '1.2' }}>
            Create your account
          </h1>
          <p className="mb-8 text-sm" style={{ color: 'var(--color-text-muted)' }}>
            Join HotelLux and start exploring premium stays
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
            <div>
              <label htmlFor="reg-name" className="input-label mb-1.5">Full Name</label>
              <input
                id="reg-name"
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Alex Johnson"
                className="input"
                autoComplete="name"
              />
            </div>
            <div>
              <label htmlFor="reg-email" className="input-label mb-1.5">Email Address</label>
              <input
                id="reg-email"
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input"
                autoComplete="email"
              />
            </div>
            <div>
              <PasswordInput id="reg-password" label="Password" value={password} onChange={e => setPassword(e.target.value)} />
            </div>
            <div>
              <PasswordInput id="reg-confirm" label="Confirm Password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} />
            </div>

            <button
              type="submit"
              id="register-submit"
              disabled={loading}
              className="btn btn-primary w-full justify-center gap-2 mt-2"
              style={{ padding: '0.875rem', fontSize: '0.9375rem', borderRadius: 'var(--radius-md)' }}
            >
              {loading
                ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Creating account…</>
                : <>Create Account <ArrowRight size={16} /></>
              }
            </button>
          </form>

          <p className="text-sm text-center mt-6" style={{ color: 'var(--color-text-muted)' }}>
            Already have an account?{' '}
            <Link to="/login" className="font-semibold no-underline" style={{ color: 'var(--color-primary)' }}>
              Sign in →
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Register
