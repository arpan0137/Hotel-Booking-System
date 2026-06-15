import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { toast } from 'sonner'
import PasswordInput from '../components/PasswordInput'
import { Hotel, Shield, ArrowRight } from 'lucide-react'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })
      const data = await res.json()
      if (!res.ok) { toast.error(data.message || 'Login failed.'); return }
      login(data.token, { name: data.name, email: data.email, role: data.role })
      toast.success(`Welcome back, ${data.name}!`)
      navigate('/')
    } catch {
      toast.error('Could not connect to server.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="flex page-enter"
      style={{ background: 'var(--color-bg)', minHeight: 'calc(100vh - 72px)' }}
    >
      {/* Left Panel — Branding */}
      <div
        className="hidden lg:flex lg:w-[45%] flex-col justify-between p-14 relative overflow-hidden"
        style={{ background: 'var(--color-primary)' }}
      >
        {/* Background texture */}
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
          aria-hidden="true"
        />
        <div
          className="absolute top-0 right-0 w-72 h-72 rounded-full opacity-10 pointer-events-none"
          style={{ background: 'var(--color-gold)', filter: 'blur(80px)', transform: 'translate(30%, -30%)' }}
          aria-hidden="true"
        />

        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
            <Hotel size={20} color="white" />
          </div>
          <span className="font-heading text-2xl font-semibold text-white tracking-tight">
            HotelLux
          </span>
        </div>

        {/* Content */}
        <div>
          <blockquote className="font-heading text-3xl text-white font-medium leading-snug mb-6 italic">
            "Your next unforgettable stay is just a click away."
          </blockquote>
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white"
              style={{ background: 'var(--color-gold)' }}
              aria-hidden="true"
            >
              HL
            </div>
            <div>
              <p className="text-white text-sm font-semibold">HotelLux Team</p>
              <p className="text-white/60 text-xs">Serving premium stays</p>
            </div>
          </div>
        </div>

        {/* Trust indicator */}
        <div className="flex items-center gap-2">
          <Shield size={14} className="text-white/60" />
          <span className="text-white/60 text-xs">Your data is always secure with us</span>
        </div>
      </div>

      {/* Right Panel — Form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: 'var(--color-primary)' }}
            >
              <Hotel size={16} color="white" />
            </div>
            <span className="font-heading text-xl font-semibold" style={{ color: 'var(--color-text-primary)' }}>
              HotelLux
            </span>
          </div>

          <h1
            className="font-heading mb-1"
            style={{ fontSize: '2rem', fontWeight: '600', color: 'var(--color-text-primary)', lineHeight: '1.2' }}
          >
            Welcome back
          </h1>
          <p className="mb-8 text-sm" style={{ color: 'var(--color-text-muted)' }}>
            Sign in to continue your journey
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
            <div>
              <label htmlFor="email" className="input-label mb-1.5">Email Address</label>
              <input
                id="email"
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
              <PasswordInput
                id="password"
                label="Password"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              id="login-submit"
              disabled={loading}
              className="btn btn-primary w-full justify-center gap-2 mt-1"
              style={{ padding: '0.875rem', fontSize: '0.9375rem', borderRadius: 'var(--radius-md)' }}
            >
              {loading
                ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Signing in…</>
                : <>Sign In <ArrowRight size={16} /></>
              }
            </button>
          </form>

          <p className="text-sm text-center mt-6" style={{ color: 'var(--color-text-muted)' }}>
            Don't have an account?{' '}
            <Link
              to="/register"
              className="font-semibold no-underline transition-colors"
              style={{ color: 'var(--color-primary)' }}
            >
              Create one →
            </Link>
          </p>

          <p className="text-sm text-center mt-3" style={{ color: 'var(--color-text-muted)' }}>
            Hosting a property?{' '}
            <Link
              to="/register-hotel-admin"
              className="font-semibold no-underline transition-colors"
              style={{ color: 'var(--color-gold)' }}
            >
              List it here →
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login
