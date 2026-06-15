import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import PasswordInput from '../components/PasswordInput'

function RegisterHotelAdmin() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (password !== confirmPassword) {
      toast.error('Passwords do not match.')
      return
    }

    setLoading(true)
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/register-hotel-admin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      })
      const data = await res.json()

      if (!res.ok) {
        toast.error(data.message || 'Registration failed.')
        return
      }

      toast.success(data.message || 'Registration submitted for approval!')
      setName('')
      setEmail('')
      setPassword('')
      setConfirmPassword('')
    } catch {
      toast.error('Could not connect to server.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex items-center justify-center px-4 pt-24 pb-16 page-enter" style={{ background: 'linear-gradient(160deg, #F8F7F4 0%, #EEF2FF 40%, #F8F7F4 100%)', minHeight: 'calc(100vh - 72px)' }}>
      <div 
        className="rounded-[2rem] p-10 w-full max-w-md"
        style={{
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          boxShadow: 'var(--shadow-xl)'
        }}
      >
        <h1 className="text-page-title mb-2 font-heading" style={{ color: 'var(--color-text-primary)' }}>
          List Your Property
        </h1>
        <p className="text-body text-sm mb-8">
          Register as a hotel admin to showcase and manage your luxury spaces
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div>
            <label className="input-label mb-1.5">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="input"
            />
          </div>
          <div>
            <label className="input-label mb-1.5">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="input"
            />
          </div>
          
          <div>
            <PasswordInput label="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <div>
            <PasswordInput label="Confirm Password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary w-full py-4 mt-2 rounded-xl text-sm"
          >
            {loading ? 'Submitting...' : 'Submit for Approval'}
          </button>
        </form>

        <p className="text-center text-sm mt-8" style={{ color: 'var(--color-text-secondary)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--color-gold)', fontWeight: '600' }} className="hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  )
}

export default RegisterHotelAdmin
