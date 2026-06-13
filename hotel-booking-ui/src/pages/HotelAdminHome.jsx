import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { DollarSign, TrendingUp, Activity, CalendarCheck } from 'lucide-react'

function HotelAdminHome() {
  const { token } = useAuth()
  const [stats, setStats] = useState(null)
  const [hotelCount, setHotelCount] = useState(0)
  const [chartTooltip, setChartTooltip] = useState(null)

  useEffect(() => {
    fetchStats()
    fetchHotelCount()
  }, [])

  const fetchStats = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/dashboard/stats`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) setStats(await res.json())
    } catch { /* silent */ }
  }

  const fetchHotelCount = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/hotels/my`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        setHotelCount(data.length)
      }
    } catch { /* silent */ }
  }

  if (!stats) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-20 text-center text-gray-500">
        Loading dashboard data...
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
      bg: 'bg-teal-50',
      color: 'text-teal-600'
    },
    {
      label: 'Total Bookings',
      value: stats.totalBookings,
      icon: TrendingUp,
      bg: 'bg-indigo-50',
      color: 'text-indigo-600'
    },
    {
      label: 'Active Bookings',
      value: stats.activeBookings,
      icon: Activity,
      bg: 'bg-yellow-50',
      color: 'text-yellow-600'
    },
    {
      label: 'Properties',
      value: hotelCount,
      icon: CalendarCheck,
      bg: 'bg-blue-50',
      color: 'text-blue-600'
    }
  ]

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 space-y-6">
      {/* Header */}
      <div className="mb-2">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Business Dashboard</h1>
        <p className="text-gray-500 text-sm">Overview of your hotel performance and earnings</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {statCards.map(({ label, value, icon: Icon, bg, color }) => (
          <div key={label} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
            <div className={`p-4 ${bg} ${color} rounded-lg`}>
              <Icon size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">{label}</p>
              <p className="text-2xl font-bold text-gray-900">{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Chart + Recent Bookings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900 mb-2">
            Monthly Earnings ({new Date().getFullYear()})
          </h3>
          <div className="relative">
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: 220 }}>
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {yTicks.map((t, i) => (
                <g key={i}>
                  <line
                    x1={padL} y1={t.y} x2={W - padR} y2={t.y}
                    stroke="#e2e8f0" strokeWidth="1"
                    strokeDasharray={i === 0 ? '0' : '4 3'}
                  />
                  <text x={padL - 6} y={t.y + 4} textAnchor="end" fontSize="9" fill="#94a3b8">
                    {t.label}
                  </text>
                </g>
              ))}

              <path d={areaPath} fill="url(#areaGrad)" />
              <path d={linePath} fill="none" stroke="#3b82f6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

              {chartTooltip && (() => {
                const activeIdx = months.indexOf(chartTooltip.month)
                const pt = points[activeIdx]
                return pt && data[activeIdx] > 0 ? (
                  <line
                    x1={pt.x} y1={pt.y} x2={pt.x} y2={padT + chartH}
                    stroke="#3b82f6" strokeWidth="1" strokeDasharray="4 3" opacity="0.5"
                    style={{ pointerEvents: 'none' }}
                  />
                ) : null
              })()}

              {points.map((pt, i) => (
                <g key={i}>
                  <circle
                    cx={pt.x} cy={pt.y}
                    r={chartTooltip?.month === months[i] ? 6 : 4}
                    fill="white" stroke="#3b82f6" strokeWidth="2.5"
                    style={{ transition: 'r 0.1s ease', pointerEvents: 'none' }}
                  />
                  <text x={pt.x} y={H - 6} textAnchor="middle" fontSize="9" fill="#94a3b8">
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
                className="absolute pointer-events-none z-20 bg-gray-900 text-white text-xs font-semibold px-2.5 py-1.5 rounded-lg shadow-lg whitespace-nowrap"
                style={{
                  left: chartTooltip.x,
                  top: chartTooltip.y,
                  transform: 'translate(-50%, -130%)'
                }}
              >
                <span className="text-blue-300 mr-1">{chartTooltip.month}</span>
                ₹{chartTooltip.value.toLocaleString()}
              </div>
            )}
          </div>
        </div>

        {/* Recent Bookings */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900 mb-6">Recent Bookings</h3>
          <div className="space-y-4">
            {stats.recentBookings.length === 0 ? (
              <p className="text-sm text-gray-500">No recent bookings found.</p>
            ) : (
              stats.recentBookings.map(b => (
                <div key={b.id} className="pb-4 border-b border-gray-50 last:border-0 last:pb-0">
                  <div className="flex justify-between items-start mb-1">
                    <p className="font-semibold text-gray-900 text-sm">{b.guestName}</p>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      b.status === 'Confirmed' || b.status === 'Completed'
                        ? 'bg-green-100 text-green-700'
                        : b.status === 'Pending'
                        ? 'bg-yellow-100 text-yellow-700'
                        : b.status === 'Cancelled'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}>
                      {b.status}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mb-1">{b.hotelName}</p>
                  <div className="flex justify-between items-center">
                    <p className="text-xs text-gray-400">
                      {new Date(b.checkInDate).toLocaleDateString()} – {new Date(b.checkOutDate).toLocaleDateString()}
                    </p>
                    <p className="text-sm font-bold text-teal-600">₹{b.totalPrice}</p>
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
