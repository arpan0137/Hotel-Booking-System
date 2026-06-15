import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { DollarSign, TrendingUp, Activity, CalendarCheck } from 'lucide-react'
import { useDashboardStats, useMyHotels } from '../hooks/queries/useDashboard'

function HotelAdminHome() {
  const [chartTooltip, setChartTooltip] = useState(null)

  const { data: stats, isLoading: loadingStats } = useDashboardStats()
  const { data: myHotels, isLoading: loadingHotels } = useMyHotels()
  const hotelCount = myHotels?.length || 0

  if (loadingStats || loadingHotels || !stats) {
    return (
      <div className="container-xl" style={{ paddingTop: '6rem', paddingBottom: '4rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
        <div className="inline-block w-12 h-12 border-4 border-slate-200 border-t-amber-600 rounded-full animate-spin mb-4"></div>
        <p className="text-sm">Loading business dashboard...</p>
      </div>
    )
  }

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const data = stats.monthlyEarnings
  const max = Math.max(...data, 1)
  const W = 600, H = 200, padL = 52, padR = 16, padT = 16, padB = 32
  const chartW = W - padL - padR
  const chartH = H - padT - padB
  const xStep = chartW / (data.length - 1)
  const points = data.map((v, i) => ({
    x: padL + i * xStep,
    y: padT + chartH - (v / max) * chartH,
    v
  }))

  const smooth = (pts) => {
    let d = `M ${pts[0].x} ${pts[0].y}`
    for (let i = 0; i < pts.length - 1; i++) {
      const cpx = (pts[i].x + pts[i + 1].x) / 2
      d += ` C ${cpx} ${pts[i].y}, ${cpx} ${pts[i + 1].y}, ${pts[i + 1].x} ${pts[i + 1].y}`
    }
    return d
  }

  const linePath = smooth(points)
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${padT + chartH} L ${points[0].x} ${padT + chartH} Z`

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map(t => ({
    y: padT + chartH - t * chartH,
    label: max * t >= 1000 ? `₹${(max * t / 1000).toFixed(0)}k` : `₹${(max * t).toFixed(0)}`
  }))

  const statCards = [
    {
      label: 'Total Revenue',
      value: `₹${stats.totalRevenue.toLocaleString()}`,
      icon: DollarSign,
      bg: 'rgba(184, 149, 42, 0.1)',
      color: 'var(--color-gold)'
    },
    {
      label: 'Total Bookings',
      value: stats.totalBookings,
      icon: TrendingUp,
      bg: 'rgba(30, 58, 138, 0.08)',
      color: 'var(--color-primary)'
    },
    {
      label: 'Active Bookings',
      value: stats.activeBookings,
      icon: Activity,
      bg: 'rgba(59, 130, 246, 0.08)',
      color: 'var(--color-secondary)'
    },
    {
      label: 'Properties',
      value: hotelCount,
      icon: CalendarCheck,
      bg: 'rgba(184, 149, 42, 0.08)',
      color: 'var(--color-gold)'
    }
  ]

  return (
    <div className="container-xl page-enter" style={{ paddingTop: '6rem', paddingBottom: '4rem' }}>
      {/* Header */}
      <div className="mb-2">
        <h1 className="text-page-title font-heading mb-1" style={{ color: 'var(--color-text-primary)' }}>
          Business Dashboard
        </h1>
        <p className="text-body text-sm">Overview of your hotel performance and earnings</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {statCards.map(({ label, value, icon: Icon, bg, color }) => (
          <div 
            key={label} 
            className="p-6 rounded-2xl border flex items-center gap-4 transition-all duration-300"
            style={{
              background: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
              boxShadow: 'var(--shadow-sm)'
            }}
          >
            <div 
              className="p-4 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: bg, color: color }}
            >
              <Icon size={22} />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--color-text-muted)' }}>
                {label}
              </p>
              <p className="text-2xl font-bold" style={{ color: 'var(--color-text-primary)' }}>
                {value}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Chart + Recent Bookings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Chart */}
        <div 
          className="lg:col-span-2 p-6 rounded-3xl border"
          style={{
            background: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
            boxShadow: 'var(--shadow-sm)'
          }}
        >
          <h3 className="text-lg font-bold mb-4 font-heading" style={{ color: 'var(--color-text-primary)' }}>
            Monthly Earnings ({new Date().getFullYear()})
          </h3>
          <div className="relative">
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: 220 }}>
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-gold)" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="var(--color-gold)" stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {yTicks.map((t, i) => (
                <g key={i}>
                  <line
                    x1={padL} y1={t.y} x2={W - padR} y2={t.y}
                    stroke="var(--color-border)" strokeWidth="0.75"
                    strokeDasharray={i === 0 ? '0' : '4 3'}
                  />
                  <text x={padL - 8} y={t.y + 3} textAnchor="end" fontSize="9" fontWeight="500" fill="var(--color-text-light)">
                    {t.label}
                  </text>
                </g>
              ))}

              <path d={areaPath} fill="url(#areaGrad)" />
              <path d={linePath} fill="none" stroke="var(--color-gold)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

              {chartTooltip && (() => {
                const activeIdx = months.indexOf(chartTooltip.month)
                const pt = points[activeIdx]
                return pt && data[activeIdx] > 0 ? (
                  <line
                    x1={pt.x} y1={pt.y} x2={pt.x} y2={padT + chartH}
                    stroke="var(--color-gold)" strokeWidth="1" strokeDasharray="4 3" opacity="0.5"
                    style={{ pointerEvents: 'none' }}
                  />
                ) : null
              })()}

              {points.map((pt, i) => (
                <g key={i}>
                  <circle
                    cx={pt.x} cy={pt.y}
                    r={chartTooltip?.month === months[i] ? 6 : 3.5}
                    fill="white" stroke="var(--color-gold)" strokeWidth="2.5"
                    style={{ transition: 'r 0.15s ease', pointerEvents: 'none' }}
                  />
                  <text x={pt.x} y={H - 6} textAnchor="middle" fontSize="9" fontWeight="600" fill="var(--color-text-light)">
                    {months[i]}
                  </text>
                </g>
              ))}

              <rect
                x={padL} y={padT} width={chartW} height={chartH}
                fill="transparent"
                style={{ cursor: 'pointer' }}
                onMouseMove={(e) => {
                  const svg = e.currentTarget.closest('svg')
                  const rect = svg.getBoundingClientRect()
                  const scaleX = W / rect.width
                  const mouseXInViewbox = (e.clientX - rect.left) * scaleX
                  let nearest = 0, minDist = Infinity
                  points.forEach((pt, i) => {
                    const dist = Math.abs(pt.x - mouseXInViewbox)
                    if (dist < minDist) { minDist = dist; nearest = i }
                  })
                  setChartTooltip({
                    x: e.clientX - rect.left,
                    y: e.clientY - rect.top,
                    month: months[nearest],
                    value: data[nearest]
                  })
                }}
                onMouseLeave={() => setChartTooltip(null)}
              />
            </svg>

            {chartTooltip && (
              <div
                className="absolute pointer-events-none z-20 bg-gray-900 text-white text-xs font-semibold px-3 py-2 rounded-xl shadow-xl whitespace-nowrap"
                style={{
                  left: chartTooltip.x,
                  top: chartTooltip.y,
                  transform: 'translate(-50%, -130%)'
                }}
              >
                <span className="text-amber-400 mr-1.5">{chartTooltip.month}</span>
                ₹{chartTooltip.value.toLocaleString()}
              </div>
            )}
          </div>
        </div>

        {/* Recent Bookings */}
        <div 
          className="p-6 rounded-3xl border flex flex-col"
          style={{
            background: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
            boxShadow: 'var(--shadow-sm)'
          }}
        >
          <h3 className="text-lg font-bold mb-6 font-heading" style={{ color: 'var(--color-text-primary)' }}>
            Recent Bookings
          </h3>
          <div className="space-y-4 flex-1 overflow-y-auto pr-1">
            {stats.recentBookings.length === 0 ? (
              <p className="text-sm text-gray-400 italic">No recent bookings found.</p>
            ) : (
              stats.recentBookings.map(b => (
                <div key={b.id} className="pb-4 border-b last:border-0 last:pb-0" style={{ borderColor: 'var(--color-border-subtle)' }}>
                  <div className="flex justify-between items-start mb-1.5">
                    <p className="font-semibold text-sm" style={{ color: 'var(--color-text-primary)' }}>{b.guestName}</p>
                    <span className={`badge ${
                      b.status === 'Confirmed' || b.status === 'Completed'
                        ? 'badge-confirmed'
                        : b.status === 'Pending'
                        ? 'badge-pending'
                        : b.status === 'Cancelled'
                        ? 'badge-cancelled'
                        : 'badge-primary'
                    }`}>
                      {b.status}
                    </span>
                  </div>
                  <p className="text-xs mb-2" style={{ color: 'var(--color-text-muted)' }}>{b.hotelName}</p>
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
    </div>
  )
}

export default HotelAdminHome
