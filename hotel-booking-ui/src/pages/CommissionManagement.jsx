import { useState } from 'react'
import { toast } from 'sonner'
import {
  BadgePercent, Building2, DollarSign, Edit2,
  TrendingUp, X, Check, BarChart2,
} from 'lucide-react'
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend,
} from 'recharts'
import {
  useCurrentCommissionRate,
  useCommissionSummary,
  useUpdateCommissionRate,
} from '../hooks/queries/useCommission'

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

function fmt(n) { return `₹${(n || 0).toLocaleString('en-IN')}` }
function pct(n) { return `${(n || 0).toFixed(1)}%` }

export default function CommissionManagement() {
  const currentYear = new Date().getFullYear()
  const [year, setYear]           = useState(currentYear)
  const [editing, setEditing]     = useState(false)
  const [rateInput, setRateInput] = useState('')

  const { data: currentRate } = useCurrentCommissionRate()
  const { data: summary, isLoading } = useCommissionSummary(year)
  const updateRate = useUpdateCommissionRate()

  const handleEditOpen = () => {
    setRateInput(String(currentRate?.rate ?? 10))
    setEditing(true)
  }

  const handleSaveRate = async () => {
    const parsed = parseFloat(rateInput)
    if (isNaN(parsed) || parsed < 0 || parsed > 50) {
      toast.error('Rate must be between 0 and 50')
      return
    }
    try {
      await updateRate.mutateAsync(parsed)
      toast.success(`Commission rate updated to ${parsed}%`)
      setEditing(false)
    } catch {
      toast.error('Failed to update commission rate')
    }
  }

  const chartData = MONTHS.map((m, i) => ({
    name:       m,
    commission: summary?.monthly?.[i]?.commission ?? 0,
    revenue:    summary?.monthly?.[i]?.revenue    ?? 0,
  }))

  const years = Array.from({ length: 3 }, (_, i) => currentYear - i)

  return (
    <div className="container-xl page-enter" style={{ paddingTop: '1.5rem', paddingBottom: '4rem' }}>

      {/* Header */}
      <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
        <div>
          <h1 className="text-page-title font-heading mb-1" style={{ color: 'var(--color-text-primary)' }}>
            Commission Management
          </h1>
          <p className="text-body text-sm">
            Configure platform commission rate and track earnings distribution
          </p>
        </div>

        {/* Year selector */}
        <select
          value={year}
          onChange={e => setYear(Number(e.target.value))}
          className="form-select"
          style={{ width: 'auto' }}
        >
          {years.map(y => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>

      {/* Commission Rate Card */}
      <div
        className="p-6 rounded-3xl border mb-6 flex items-center justify-between flex-wrap gap-4"
        style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)', boxShadow: 'var(--shadow-sm)' }}
      >
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0"
            style={{ background: 'rgba(184,149,42,0.1)' }}>
            <BadgePercent size={26} style={{ color: 'var(--color-gold)' }} />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider mb-0.5"
              style={{ color: 'var(--color-text-muted)' }}>Current Platform Commission</p>
            {editing ? (
              <div className="flex items-center gap-2 mt-1">
                <input
                  type="number"
                  min="0" max="50" step="0.5"
                  value={rateInput}
                  onChange={e => setRateInput(e.target.value)}
                  className="w-24 px-3 py-1.5 rounded-lg border text-base font-bold"
                  style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-primary)', background: 'var(--color-bg)' }}
                  autoFocus
                />
                <span className="text-base font-bold" style={{ color: 'var(--color-text-secondary)' }}>%</span>
                <button
                  onClick={handleSaveRate}
                  disabled={updateRate.isPending}
                  className="w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer border-none"
                  style={{ background: 'var(--color-primary)', color: 'white' }}
                >
                  <Check size={14} />
                </button>
                <button
                  onClick={() => setEditing(false)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer border-none"
                  style={{ background: 'var(--color-bg-alt)', color: 'var(--color-text-secondary)', border: '1px solid var(--color-border)' }}
                >
                  <X size={14} />
                </button>
              </div>
            ) : (
              <p className="text-3xl font-bold" style={{ color: 'var(--color-gold)' }}>
                {currentRate?.rate ?? 10}%
              </p>
            )}
          </div>
        </div>
        {!editing && (
          <button
            onClick={handleEditOpen}
            className="flex items-center gap-2 btn btn-outline btn-sm"
          >
            <Edit2 size={14} />
            Change Rate
          </button>
        )}
      </div>

      {/* Summary stat cards */}
      {isLoading ? (
        <div className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Loading summary...</div>
      ) : summary ? (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
            <StatCard icon={<DollarSign size={16} />} label="Gross Revenue" value={fmt(summary.totalRevenue)} gold />
            <StatCard icon={<BadgePercent size={16} />} label="Platform Commission" value={fmt(summary.totalCommission)} primary />
            <StatCard icon={<Building2 size={16} />} label="Hotel Payouts" value={fmt(summary.totalHotelPayout)} />
            <StatCard icon={<TrendingUp size={16} />} label="Confirmed Bookings" value={summary.confirmedBookings} />
          </div>

          {/* Monthly chart */}
          <div
            className="p-6 rounded-3xl border mb-6"
            style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)', boxShadow: 'var(--shadow-sm)' }}
          >
            <div className="flex items-center gap-2 mb-5">
              <BarChart2 size={16} style={{ color: 'var(--color-primary)' }} />
              <h3 className="text-base font-bold font-heading" style={{ color: 'var(--color-text-primary)' }}>
                Monthly Revenue vs Commission — {year}
              </h3>
            </div>
            <ResponsiveContainer key={`comm-${year}`} width="100%" height={260}>
              <BarChart data={chartData} margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
                <Tooltip formatter={(v) => fmt(v)} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar
                  dataKey="revenue"
                  name="Gross Revenue"
                  fill="var(--color-primary)"
                  radius={[4,4,0,0]}
                  isAnimationActive
                  animationBegin={0}
                  animationDuration={1200}
                  animationEasing="ease-out"
                />
                <Bar
                  dataKey="commission"
                  name="Commission"
                  fill="var(--color-gold)"
                  radius={[4,4,0,0]}
                  isAnimationActive
                  animationBegin={200}
                  animationDuration={1200}
                  animationEasing="ease-out"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Hotel breakdown table */}
          <div
            className="p-6 rounded-3xl border"
            style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)', boxShadow: 'var(--shadow-sm)' }}
          >
            <h3 className="text-base font-bold font-heading mb-5" style={{ color: 'var(--color-text-primary)' }}>
              Commission by Hotel — {year}
            </h3>
            {summary.hotelBreakdown?.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr style={{ borderBottom: '2px solid var(--color-border)' }}>
                      {['Hotel','Bookings','Gross Revenue','Commission','Hotel Earnings','Rate'].map(h => (
                        <th key={h} className="text-left pb-2 pr-4 text-xs font-bold uppercase tracking-wider whitespace-nowrap"
                          style={{ color: 'var(--color-text-muted)' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {summary.hotelBreakdown.map((h) => (
                      <tr key={h.hotelId} style={{ borderBottom: '1px solid var(--color-border-subtle)' }}>
                        <td className="py-2.5 pr-4 font-medium whitespace-nowrap" style={{ color: 'var(--color-text-primary)' }}>{h.hotelName}</td>
                        <td className="py-2.5 pr-4" style={{ color: 'var(--color-text-secondary)' }}>{h.bookings}</td>
                        <td className="py-2.5 pr-4 font-medium" style={{ color: 'var(--color-text-primary)' }}>{fmt(h.grossRevenue)}</td>
                        <td className="py-2.5 pr-4 font-semibold" style={{ color: 'var(--color-gold)' }}>{fmt(h.commission)}</td>
                        <td className="py-2.5 pr-4" style={{ color: 'var(--color-text-secondary)' }}>{fmt(h.hotelEarnings)}</td>
                        <td className="py-2.5 pr-4" style={{ color: 'var(--color-text-muted)' }}>{pct(h.avgCommissionRate ?? summary.avgCommissionRate)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-sm italic" style={{ color: 'var(--color-text-muted)' }}>No confirmed bookings for {year}.</p>
            )}
          </div>
        </>
      ) : null}
    </div>
  )
}

function StatCard({ icon, label, value, gold, primary }) {
  const color = gold ? 'var(--color-gold)' : primary ? 'var(--color-primary)' : 'var(--color-text-primary)'
  return (
    <div className="p-4 rounded-2xl border" style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)', boxShadow: 'var(--shadow-sm)' }}>
      <div className="flex items-center gap-2 mb-2" style={{ color: 'var(--color-text-muted)' }}>
        {icon}
        <p className="text-[10px] font-bold uppercase tracking-wider">{label}</p>
      </div>
      <p className="text-xl font-bold" style={{ color }}>{value}</p>
    </div>
  )
}
