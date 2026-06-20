import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  DollarSign, TrendingUp, Activity, Building2,
  XCircle, RefreshCw, BarChart2, FileText, BadgePercent
} from 'lucide-react'
import {
  ResponsiveContainer, LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip
} from 'recharts'
import { useDashboardStats, useMyHotels } from '../hooks/queries/useDashboard'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const CURRENT_YEAR = new Date().getFullYear()
const YEAR_OPTIONS = [CURRENT_YEAR, CURRENT_YEAR - 1, CURRENT_YEAR - 2]

function HotelAdminHome() {
  const [year, setYear] = useState(CURRENT_YEAR)

  const { data: stats, isLoading: loadingStats } = useDashboardStats(year)
  const { data: myHotels, isLoading: loadingHotels } = useMyHotels()
  const hotelCount = myHotels?.length || 0

  if (loadingStats || loadingHotels) {
    return (
      <div className="container-xl" style={{ paddingTop: '1.5rem', paddingBottom: '4rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
        <div className="inline-block w-12 h-12 border-4 border-slate-200 border-t-amber-600 rounded-full animate-spin mb-4" />
        <p className="text-sm">Loading business dashboard...</p>
      </div>
    )
  }

  if (!stats) return null

  const monthlyChartData = MONTHS.map((month, i) => ({
    month,
    Revenue: stats.monthlyEarnings?.[i] || 0,
    Bookings: stats.monthlyBookingCounts?.[i] || 0,
  }))

  const statCards = [
    { label: 'Total Revenue',     value: `₹${(stats.totalRevenue || 0).toLocaleString()}`,          icon: DollarSign, bg: 'rgba(184,149,42,0.1)',   color: 'var(--color-gold)' },
    { label: 'Total Bookings',    value: stats.totalBookings || 0,                                    icon: TrendingUp, bg: 'rgba(30,58,138,0.08)',    color: 'var(--color-primary)' },
    { label: 'Active Bookings',   value: stats.activeBookings || 0,                                   icon: Activity,   bg: 'rgba(59,130,246,0.08)',   color: 'var(--color-secondary)' },
    { label: 'Properties',        value: hotelCount,                                                  icon: Building2,  bg: 'rgba(184,149,42,0.08)',   color: 'var(--color-gold)' },
    { label: 'Occupancy Rate',    value: `${stats.occupancyRate || 0}%`,                              icon: BarChart2,  bg: 'rgba(16,185,129,0.08)',   color: '#10B981' },
    { label: 'Avg Booking Value', value: `₹${(stats.averageBookingValue || 0).toLocaleString()}`,    icon: RefreshCw,  bg: 'rgba(99,102,241,0.08)',   color: '#6366F1' },
    { label: 'Cancellations',     value: `${stats.cancellationCount || 0} (${stats.cancellationRate || 0}%)`, icon: XCircle, bg: 'rgba(239,68,68,0.08)', color: '#EF4444' },
    { label: 'Total Refunds',     value: `₹${(stats.totalRefundsIssued || 0).toLocaleString()}`,    icon: RefreshCw,  bg: 'rgba(245,158,11,0.08)',   color: '#F59E0B' },
  ]

  return (
    <div className="container-xl page-enter" style={{ paddingTop: '1.5rem', paddingBottom: '4rem' }}>

      {/* Header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <div>
          <h1 className="text-page-title font-heading mb-1" style={{ color: 'var(--color-text-primary)' }}>
            Business Dashboard
          </h1>
          <p className="text-body text-sm">Overview of your hotel performance and earnings</p>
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
          <Link to="/reports" className="flex items-center gap-2 btn btn-primary btn-sm">
            <FileText size={14} /> Reports
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {statCards.map(({ label, value, icon: Icon, bg, color }) => (
          <div key={label} className="p-5 rounded-2xl border flex items-center gap-3"
            style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)', boxShadow: 'var(--shadow-sm)' }}>
            <div className="p-3 rounded-xl shrink-0" style={{ backgroundColor: bg, color }}>
              <Icon size={18} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider mb-0.5 truncate" style={{ color: 'var(--color-text-muted)' }}>{label}</p>
              <p className="text-lg font-bold truncate" style={{ color: 'var(--color-text-primary)' }}>{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Commission Breakdown */}
      {(stats.totalCommission > 0 || stats.netHotelEarnings > 0) && (
        <div
          className="p-5 rounded-2xl border mb-8 flex flex-wrap gap-6 items-center"
          style={{ background: 'rgba(184,149,42,0.04)', borderColor: 'rgba(184,149,42,0.2)' }}
        >
          <BadgePercent size={20} style={{ color: 'var(--color-gold)', shrink: 0 }} />
          <div className="flex-1 flex flex-wrap gap-6">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider mb-0.5" style={{ color: 'var(--color-text-muted)' }}>Gross Revenue</p>
              <p className="text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>₹{(stats.totalRevenue || 0).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider mb-0.5" style={{ color: 'var(--color-text-muted)' }}>Platform Commission ({stats.currentCommissionRate ?? 0}%)</p>
              <p className="text-base font-bold" style={{ color: '#EF4444' }}>− ₹{(stats.totalCommission || 0).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider mb-0.5" style={{ color: 'var(--color-text-muted)' }}>Your Net Earnings</p>
              <p className="text-base font-bold" style={{ color: 'var(--color-gold)' }}>₹{(stats.netHotelEarnings || 0).toLocaleString()}</p>
            </div>
          </div>
        </div>
      )}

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
                <YAxis tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }} tickFormatter={v => v >= 1000 ? `₹${(v / 1000).toFixed(0)}k` : `₹${v}`} width={52} />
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

      {/* Room Performance + Recent Bookings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">

        {/* Room Category Performance */}
        <div className="lg:col-span-2 p-6 rounded-3xl border" style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)', boxShadow: 'var(--shadow-sm)' }}>
          <h3 className="text-base font-bold mb-4 font-heading" style={{ color: 'var(--color-text-primary)' }}>
            Room Category Performance
          </h3>
          {!stats.roomCategoryPerformance?.length ? (
            <p className="text-sm italic" style={{ color: 'var(--color-text-muted)' }}>No room categories found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                    {['Room Category', 'Hotel', 'Rooms', 'Bookings', 'Revenue', 'Occupancy'].map(h => (
                      <th key={h} className="text-left pb-2 pr-4 text-xs font-bold uppercase tracking-wider whitespace-nowrap" style={{ color: 'var(--color-text-muted)' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {stats.roomCategoryPerformance.map(rc => (
                    <tr key={rc.categoryId} style={{ borderBottom: '1px solid var(--color-border-subtle)' }}>
                      <td className="py-3 pr-4 font-semibold whitespace-nowrap" style={{ color: 'var(--color-text-primary)' }}>{rc.categoryName}</td>
                      <td className="py-3 pr-4 text-xs whitespace-nowrap" style={{ color: 'var(--color-text-muted)' }}>{rc.hotelName}</td>
                      <td className="py-3 pr-4">{rc.totalRooms}</td>
                      <td className="py-3 pr-4">{rc.bookings}</td>
                      <td className="py-3 pr-4 font-semibold" style={{ color: 'var(--color-primary)' }}>₹{rc.revenue.toLocaleString()}</td>
                      <td className="py-3">
                        <div className="flex items-center gap-2 min-w-[80px]">
                          <div className="flex-1 h-1.5 rounded-full" style={{ background: 'var(--color-border)' }}>
                            <div className="h-1.5 rounded-full" style={{
                              width: `${Math.min(rc.occupancyRate, 100)}%`,
                              background: rc.occupancyRate > 70 ? '#10B981' : rc.occupancyRate > 40 ? 'var(--color-gold)' : '#EF4444'
                            }} />
                          </div>
                          <span className="text-xs font-bold w-10 text-right">{rc.occupancyRate}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Recent Bookings */}
        <div className="p-6 rounded-3xl border flex flex-col" style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)', boxShadow: 'var(--shadow-sm)' }}>
          <h3 className="text-base font-bold mb-4 font-heading" style={{ color: 'var(--color-text-primary)' }}>
            Recent Bookings
          </h3>
          <div className="space-y-4 flex-1 overflow-y-auto pr-1">
            {!stats.recentBookings?.length ? (
              <p className="text-sm italic" style={{ color: 'var(--color-text-muted)' }}>No recent bookings.</p>
            ) : (
              stats.recentBookings.map(b => (
                <div key={b.id} className="pb-4 border-b last:border-0 last:pb-0" style={{ borderColor: 'var(--color-border-subtle)' }}>
                  <div className="flex justify-between items-start mb-1">
                    <p className="font-semibold text-sm" style={{ color: 'var(--color-text-primary)' }}>{b.guestName}</p>
                    <span className={`badge ${b.status === 'Confirmed' || b.status === 'Completed' ? 'badge-confirmed' : b.status === 'Pending' ? 'badge-pending' : 'badge-cancelled'}`}>
                      {b.status}
                    </span>
                  </div>
                  <p className="text-xs mb-1.5" style={{ color: 'var(--color-text-muted)' }}>{b.hotelName}</p>
                  <div className="flex justify-between items-center">
                    <p className="text-[10px] uppercase font-bold tracking-wider" style={{ color: 'var(--color-text-light)' }}>
                      {new Date(b.checkInDate).toLocaleDateString()} – {new Date(b.checkOutDate).toLocaleDateString()}
                    </p>
                    <p className="text-sm font-bold" style={{ color: 'var(--color-primary)' }}>₹{b.totalPrice.toLocaleString()}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Hotel Breakdown — only if admin has multiple hotels */}
      {stats.hotelBreakdown?.length > 1 && (
        <div className="p-6 rounded-3xl border" style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)', boxShadow: 'var(--shadow-sm)' }}>
          <h3 className="text-base font-bold mb-4 font-heading" style={{ color: 'var(--color-text-primary)' }}>
            Revenue by Property
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                  {['Property', 'Location', 'Total Bookings', 'Active', 'Revenue'].map(h => (
                    <th key={h} className="text-left pb-2 pr-6 text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--color-text-muted)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {stats.hotelBreakdown.map(h => (
                  <tr key={h.hotelId} style={{ borderBottom: '1px solid var(--color-border-subtle)' }}>
                    <td className="py-3 pr-6 font-semibold" style={{ color: 'var(--color-text-primary)' }}>{h.hotelName}</td>
                    <td className="py-3 pr-6 text-xs" style={{ color: 'var(--color-text-muted)' }}>{h.location}</td>
                    <td className="py-3 pr-6">{h.bookings}</td>
                    <td className="py-3 pr-6"><span className="badge badge-pending">{h.activeBookings}</span></td>
                    <td className="py-3 font-bold" style={{ color: 'var(--color-gold)' }}>₹{h.revenue.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

export default HotelAdminHome
