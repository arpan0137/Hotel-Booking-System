import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  DollarSign, TrendingUp, Hotel, Users,
  XCircle, RefreshCw, Star, FileText, BadgePercent
} from 'lucide-react'
import {
  ResponsiveContainer, LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend
} from 'recharts'
import { useAdminStats } from '../hooks/queries/useDashboard'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const CURRENT_YEAR = new Date().getFullYear()
const YEAR_OPTIONS = [CURRENT_YEAR, CURRENT_YEAR - 1, CURRENT_YEAR - 2]

function AdminAnalytics() {
  const [year, setYear] = useState(CURRENT_YEAR)
  const { data: stats, isLoading } = useAdminStats(year)

  if (isLoading) {
    return (
      <div className="container-xl" style={{ paddingTop: '1.5rem', paddingBottom: '4rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
        <div className="inline-block w-12 h-12 border-4 border-slate-200 border-t-amber-600 rounded-full animate-spin mb-4" />
        <p className="text-sm">Loading platform analytics...</p>
      </div>
    )
  }

  if (!stats) return null

  const monthlyChartData = MONTHS.map((month, i) => ({
    month,
    Revenue: stats.monthlyRevenue?.[i] || 0,
    Bookings: stats.monthlyBookingCounts?.[i] || 0,
  }))

  const statCards = [
    { label: 'Platform Revenue',    value: `₹${(stats.totalRevenue || 0).toLocaleString()}`,                 icon: DollarSign,   bg: 'rgba(184,149,42,0.1)',  color: 'var(--color-gold)' },
    { label: 'Commission Earned',   value: `₹${(stats.totalCommissionEarned || 0).toLocaleString()}`,        icon: BadgePercent, bg: 'rgba(184,149,42,0.08)', color: 'var(--color-gold)' },
    { label: 'Total Bookings',      value: stats.totalBookings || 0,                                          icon: TrendingUp,   bg: 'rgba(30,58,138,0.08)',  color: 'var(--color-primary)' },
    { label: 'Total Hotels',        value: stats.totalHotels || 0,                                            icon: Hotel,        bg: 'rgba(59,130,246,0.08)', color: 'var(--color-secondary)' },
    { label: 'Total Users',         value: stats.totalUsers || 0,                                             icon: Users,        bg: 'rgba(16,185,129,0.08)', color: '#10B981' },
    { label: 'Cancellations',       value: `${stats.cancellationCount || 0} (${stats.cancellationRate || 0}%)`, icon: XCircle,    bg: 'rgba(239,68,68,0.08)',  color: '#EF4444' },
    { label: 'Total Refunds',       value: `₹${(stats.totalRefundsIssued || 0).toLocaleString()}`,           icon: RefreshCw,    bg: 'rgba(245,158,11,0.08)', color: '#F59E0B' },
    { label: 'Hotel Payouts',       value: `₹${(stats.totalHotelPayouts || 0).toLocaleString()}`,            icon: DollarSign,   bg: 'rgba(99,102,241,0.08)', color: '#6366F1' },
  ]

  const ub = stats.userBreakdown || {}

  return (
    <div className="container-xl page-enter" style={{ paddingTop: '1.5rem', paddingBottom: '4rem' }}>

      {/* Header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <div>
          <h1 className="text-page-title font-heading mb-1" style={{ color: 'var(--color-text-primary)' }}>
            Platform Analytics
          </h1>
          <p className="text-body text-sm">System-wide performance, revenue, and user insights</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={year}
            onChange={e => setYear(Number(e.target.value))}
            className="form-select"
            style={{ width: 'auto' }}
          >
            {YEAR_OPTIONS.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
          <Link to="/admin/commission" className="flex items-center gap-2 btn btn-outline btn-sm">
            <BadgePercent size={14} /> Commission
          </Link>
          <Link to="/reports" className="flex items-center gap-2 btn btn-primary btn-sm">
            <FileText size={14} /> Reports
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {statCards.map(({ label, value, icon: Icon, bg, color }) => (
          <div key={label} className="p-5 rounded-2xl border flex flex-col gap-3"
            style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)', boxShadow: 'var(--shadow-sm)' }}>
            <div className="p-2.5 rounded-xl w-fit" style={{ backgroundColor: bg, color }}>
              <Icon size={16} />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider mb-0.5" style={{ color: 'var(--color-text-muted)' }}>{label}</p>
              <p className="text-lg font-bold" style={{ color: 'var(--color-text-primary)' }}>{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">

        {/* Revenue Trend */}
        <div className="p-6 rounded-3xl border" style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)', boxShadow: 'var(--shadow-sm)' }}>
          <h3 className="text-base font-bold mb-4 font-heading" style={{ color: 'var(--color-text-primary)' }}>
            Monthly Revenue — {year}
          </h3>
          <div key={`rev-${year}`} className="chart-draw">
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={monthlyChartData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }} tickFormatter={v => v >= 1000 ? `₹${(v / 1000).toFixed(0)}k` : `₹${v}`} width={56} />
                <Tooltip
                  formatter={v => [`₹${v.toLocaleString()}`, 'Revenue']}
                  contentStyle={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 8, fontSize: 12 }}
                />
                <Line
                  type="monotone"
                  dataKey="Revenue"
                  stroke="var(--color-gold)"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                  activeDot={{ r: 5 }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Booking Trends */}
        <div className="p-6 rounded-3xl border" style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)', boxShadow: 'var(--shadow-sm)' }}>
          <h3 className="text-base font-bold mb-4 font-heading" style={{ color: 'var(--color-text-primary)' }}>
            Monthly Bookings — {year}
          </h3>
          <ResponsiveContainer key={`bk-${year}`} width="100%" height={220}>
            <BarChart data={monthlyChartData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }} allowDecimals={false} width={36} />
              <Tooltip contentStyle={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 8, fontSize: 12 }} />
              <Bar
                dataKey="Bookings"
                fill="var(--color-primary)"
                radius={[4, 4, 0, 0]}
                isAnimationActive
                animationBegin={150}
                animationDuration={1200}
                animationEasing="ease-out"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Hotels + User Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Top Hotels by Revenue */}
        <div className="lg:col-span-2 p-6 rounded-3xl border" style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)', boxShadow: 'var(--shadow-sm)' }}>
          <h3 className="text-base font-bold mb-4 font-heading" style={{ color: 'var(--color-text-primary)' }}>
            Top Hotels by Revenue
          </h3>
          {!stats.topHotels?.length ? (
            <p className="text-sm italic" style={{ color: 'var(--color-text-muted)' }}>No hotel data available.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                    {['#', 'Hotel', 'Location', 'Rating', 'Bookings', 'Revenue'].map(h => (
                      <th key={h} className="text-left pb-2 pr-4 text-xs font-bold uppercase tracking-wider whitespace-nowrap" style={{ color: 'var(--color-text-muted)' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {stats.topHotels.map((h, i) => (
                    <tr key={h.hotelId} style={{ borderBottom: '1px solid var(--color-border-subtle)' }}>
                      <td className="py-3 pr-4 font-bold text-xs" style={{ color: 'var(--color-text-muted)' }}>#{i + 1}</td>
                      <td className="py-3 pr-4 font-semibold whitespace-nowrap" style={{ color: 'var(--color-text-primary)' }}>
                        {h.hotelName}
                        <span className="ml-1.5 text-[10px]">{'★'.repeat(h.starCategory)}</span>
                      </td>
                      <td className="py-3 pr-4 text-xs whitespace-nowrap" style={{ color: 'var(--color-text-muted)' }}>{h.location}</td>
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-1">
                          <Star size={11} className="text-amber-400 fill-amber-400" />
                          <span className="text-xs font-semibold">{h.rating.toFixed(1)}</span>
                        </div>
                      </td>
                      <td className="py-3 pr-4">{h.bookings}</td>
                      <td className="py-3 font-bold" style={{ color: 'var(--color-gold)' }}>₹{h.revenue.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* User Breakdown */}
        <div className="p-6 rounded-3xl border" style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)', boxShadow: 'var(--shadow-sm)' }}>
          <h3 className="text-base font-bold mb-4 font-heading" style={{ color: 'var(--color-text-primary)' }}>
            User Breakdown
          </h3>
          <div className="space-y-4">
            {[
              { label: 'Total Users',        value: ub.totalUsers || 0,       color: 'var(--color-primary)' },
              { label: 'Regular Users',      value: ub.regularUsers || 0,     color: '#10B981' },
              { label: 'Hotel Admins',       value: ub.hotelAdmins || 0,      color: 'var(--color-gold)' },
              { label: 'Super Admins',       value: ub.superAdmins || 0,      color: '#6366F1' },
              { label: 'Pending Approvals',  value: ub.pendingApprovals || 0, color: '#EF4444' },
            ].map(({ label, value, color }) => (
              <div key={label} className="flex items-center justify-between py-2" style={{ borderBottom: '1px solid var(--color-border-subtle)' }}>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ background: color }} />
                  <span className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>{label}</span>
                </div>
                <span className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>{value}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4" style={{ borderTop: '1px solid var(--color-border)' }}>
            <Link to="/admin" className="text-sm font-semibold" style={{ color: 'var(--color-primary)' }}>
              Manage Users →
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminAnalytics
