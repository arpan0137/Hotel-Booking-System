import { useState, useCallback } from 'react'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import { FileText, Download, Search, FileDown } from 'lucide-react'
import { toast } from 'sonner'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { useAuth } from '../context/AuthContext'
import { useReportPreview, downloadReportCsv } from '../hooks/queries/useReports'
import { useMyHotels } from '../hooks/queries/useDashboard'

const REPORT_TYPES_BASE = [
  { value: 'revenue',     label: 'Revenue Report',     desc: 'Revenue, net income, refunds, and booking values' },
  { value: 'booking',     label: 'Booking Report',      desc: 'All bookings with status breakdown and trends' },
  { value: 'occupancy',   label: 'Occupancy Report',    desc: 'Room and hotel occupancy rates' },
  { value: 'performance', label: 'Performance Report',  desc: 'Hotel-level KPIs, ratings, and comparisons' },
]
const COMMISSION_TYPE = { value: 'commission', label: 'Commission Report', desc: 'Platform commission vs hotel earnings breakdown' }

function Reports() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'super_admin'
  const REPORT_TYPES = isAdmin
    ? [...REPORT_TYPES_BASE, COMMISSION_TYPE]
    : REPORT_TYPES_BASE

  const { data: myHotels } = useMyHotels()

  const [reportType, setReportType] = useState('revenue')
  const [startDate, setStartDate]   = useState(new Date(new Date().getFullYear(), 0, 1))
  const [endDate, setEndDate]       = useState(new Date())
  const [hotelId, setHotelId]       = useState('')
  const [runQuery, setRunQuery]     = useState(false)
  const [csvLoading, setCsvLoading] = useState(false)
  const [pdfLoading, setPdfLoading] = useState(false)

  const queryParams = {
    type:      reportType,
    startDate: startDate?.toISOString().slice(0, 10),
    endDate:   endDate?.toISOString().slice(0, 10),
    ...(hotelId ? { hotelId } : {}),
  }

  const { data: preview, isLoading: previewLoading, refetch } = useReportPreview(queryParams, runQuery)

  const handleGenerate = () => {
    setRunQuery(true)
    refetch()
  }

  const handleCsvDownload = async () => {
    setCsvLoading(true)
    try {
      await downloadReportCsv(queryParams)
      toast.success('CSV downloaded successfully')
    } catch {
      toast.error('Failed to download CSV')
    } finally {
      setCsvLoading(false)
    }
  }

  const handlePdfDownload = useCallback(() => {
    if (!preview) return
    setPdfLoading(true)
    try {
      const doc   = new jsPDF()
      const title = REPORT_TYPES.find(r => r.value === reportType)?.label ?? 'Report'
      const range = `${queryParams.startDate} to ${queryParams.endDate}`

      // Header
      doc.setFontSize(18)
      doc.setTextColor(30, 58, 138)
      doc.text('HotelLux', 14, 18)
      doc.setFontSize(13)
      doc.setTextColor(40, 40, 40)
      doc.text(title, 14, 27)
      doc.setFontSize(9)
      doc.setTextColor(100, 100, 100)
      doc.text(`Period: ${range}`, 14, 34)
      doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 39)

      const makePdfSafe = (val) => {
        if (val === null || val === undefined) return ''
        const str = String(val)
        let safeStr = str.replaceAll('₹', 'Rs. ')
        if (safeStr.includes('★')) {
          const starCount = (safeStr.match(/★/g) || []).length
          safeStr = `${starCount} Star${starCount !== 1 ? 's' : ''}`
        }
        return safeStr
      }

      let y = 48

      // Summary cards
      const summaryItems = getSummaryItems(preview, reportType)
      if (summaryItems.length) {
        const safeSummaryItems = summaryItems.map(([label, value]) => [label, makePdfSafe(value)])
        doc.setFontSize(11)
        doc.setTextColor(30, 58, 138)
        doc.text('Summary', 14, y)
        y += 6
        autoTable(doc, {
          startY: y,
          head: [['Metric', 'Value']],
          body: safeSummaryItems,
          theme: 'striped',
          headStyles: { fillColor: [30, 58, 138], fontSize: 9 },
          bodyStyles: { fontSize: 9 },
          margin: { left: 14, right: 14 },
        })
        y = doc.lastAutoTable.finalY + 10
      }

      // Main table
      const { head, body } = getTableData(preview, reportType)
      if (body.length) {
        const safeBody = body.map(row => row.map(cell => makePdfSafe(cell)))
        doc.setFontSize(11)
        doc.setTextColor(30, 58, 138)
        doc.text('Details', 14, y)
        y += 6
        autoTable(doc, {
          startY: y,
          head: [head],
          body: safeBody,
          theme: 'grid',
          headStyles: { fillColor: [30, 58, 138], fontSize: 8 },
          bodyStyles: { fontSize: 8 },
          margin: { left: 14, right: 14 },
        })
      }

      doc.save(`${reportType}-report-${queryParams.startDate}.pdf`)
      toast.success('PDF downloaded successfully')
    } catch (e) {
      toast.error('Failed to generate PDF')
    } finally {
      setPdfLoading(false)
    }
  }, [preview, reportType, queryParams])

  return (
    <div className="container-xl page-enter" style={{ paddingTop: '1.5rem', paddingBottom: '4rem' }}>

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-page-title font-heading mb-1" style={{ color: 'var(--color-text-primary)' }}>
          Reports
        </h1>
        <p className="text-body text-sm">
          {isAdmin ? 'Platform-wide' : 'Your hotel'} reports — filter, preview, and export as CSV or PDF
        </p>
      </div>

      {/* Report Type Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {REPORT_TYPES.map(rt => (
          <button
            key={rt.value}
            onClick={() => { setReportType(rt.value); setRunQuery(false) }}
            className="p-4 rounded-2xl border text-left transition-all duration-200 cursor-pointer"
            style={{
              background: reportType === rt.value ? 'var(--color-primary)' : 'var(--color-surface)',
              borderColor: reportType === rt.value ? 'var(--color-primary)' : 'var(--color-border)',
              color: reportType === rt.value ? 'white' : 'var(--color-text-primary)',
              boxShadow: reportType === rt.value ? 'var(--shadow-md)' : 'var(--shadow-sm)',
            }}
          >
            <FileText size={16} className="mb-2" style={{ opacity: reportType === rt.value ? 1 : 0.5 }} />
            <p className="text-sm font-bold mb-0.5">{rt.label}</p>
            <p className="text-xs" style={{ opacity: 0.75 }}>{rt.desc}</p>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="p-6 rounded-3xl border mb-6" style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)', boxShadow: 'var(--shadow-sm)' }}>
        <h3 className="text-sm font-bold uppercase tracking-wider mb-4" style={{ color: 'var(--color-text-muted)' }}>Filters</h3>
        <div className="flex flex-wrap gap-4 items-end">

          {/* Date Range */}
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--color-text-muted)' }}>Start Date</label>
            <DatePicker
              selected={startDate}
              onChange={setStartDate}
              selectsStart
              startDate={startDate}
              endDate={endDate}
              maxDate={endDate}
              dateFormat="yyyy-MM-dd"
              className="px-3 py-2 rounded-lg border text-sm"
              style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)' }}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--color-text-muted)' }}>End Date</label>
            <DatePicker
              selected={endDate}
              onChange={setEndDate}
              selectsEnd
              startDate={startDate}
              endDate={endDate}
              minDate={startDate}
              maxDate={new Date()}
              dateFormat="yyyy-MM-dd"
              className="px-3 py-2 rounded-lg border text-sm"
            />
          </div>

          {/* Hotel filter (hotel admin only — super admin sees all) */}
          {!isAdmin && myHotels?.length > 1 && (
            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--color-text-muted)' }}>Hotel</label>
              <select
                value={hotelId}
                onChange={e => setHotelId(e.target.value)}
                className="form-select"
              >
                <option value="">All Hotels</option>
                {myHotels.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
              </select>
            </div>
          )}

          {/* Generate */}
          <button
            onClick={handleGenerate}
            disabled={previewLoading}
            className="flex items-center gap-2 btn btn-primary"
          >
            <Search size={14} />
            {previewLoading ? 'Generating...' : 'Generate Preview'}
          </button>
        </div>
      </div>

      {/* Preview Table */}
      {preview && (
        <div className="p-6 rounded-3xl border" style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)', boxShadow: 'var(--shadow-sm)' }}>

          {/* Summary + Export buttons */}
          <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
            <div>
              <h3 className="text-base font-bold font-heading mb-1" style={{ color: 'var(--color-text-primary)' }}>
                {REPORT_TYPES.find(r => r.value === reportType)?.label}
              </h3>
              <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                {queryParams.startDate} → {queryParams.endDate}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={handleCsvDownload}
                disabled={csvLoading}
                className="flex items-center gap-2 btn btn-outline btn-sm"
              >
                <Download size={14} />
                {csvLoading ? 'Downloading...' : 'Export CSV'}
              </button>
              <button
                onClick={handlePdfDownload}
                disabled={pdfLoading}
                className="flex items-center gap-2 btn btn-primary btn-sm"
              >
                <FileDown size={14} />
                {pdfLoading ? 'Generating...' : 'Export PDF'}
              </button>
            </div>
          </div>

          {/* Summary Cards */}
          <SummaryCards preview={preview} type={reportType} />

          {/* Detail Table */}
          <PreviewTable preview={preview} type={reportType} />
        </div>
      )}
    </div>
  )
}

// ── Summary Cards ─────────────────────────────────────────────────────────────

function SummaryCards({ preview, type }) {
  const items = getSummaryItems(preview, type)
  if (!items.length) return null

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
      {items.map(([label, value]) => (
        <div key={label} className="p-4 rounded-xl" style={{ background: 'var(--color-bg-alt)', border: '1px solid var(--color-border)' }}>
          <p className="text-[10px] font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--color-text-muted)' }}>{label}</p>
          <p className="text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>{value}</p>
        </div>
      ))}
    </div>
  )
}

// ── Preview Table ─────────────────────────────────────────────────────────────

function PreviewTable({ preview, type }) {
  const { head, body } = getTableData(preview, type)
  if (!body.length) return <p className="text-sm italic" style={{ color: 'var(--color-text-muted)' }}>No data for selected period.</p>

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr style={{ borderBottom: '2px solid var(--color-border)' }}>
            {head.map(h => (
              <th key={h} className="text-left pb-2 pr-4 text-xs font-bold uppercase tracking-wider whitespace-nowrap" style={{ color: 'var(--color-text-muted)' }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {body.slice(0, 50).map((row, i) => (
            <tr key={i} style={{ borderBottom: '1px solid var(--color-border-subtle)' }}>
              {row.map((cell, j) => (
                <td key={j} className="py-2.5 pr-4 whitespace-nowrap" style={{ color: 'var(--color-text-primary)' }}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {body.length > 50 && (
        <p className="text-xs mt-3 italic" style={{ color: 'var(--color-text-muted)' }}>
          Showing first 50 of {body.length} rows. Export CSV/PDF for full data.
        </p>
      )}
    </div>
  )
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function fmt(n) { return `₹${(n || 0).toLocaleString()}` }
function pct(n) { return `${n || 0}%` }

function getSummaryItems(preview, type) {
  if (!preview) return []
  switch (type) {
    case 'revenue': return [
      ['Total Revenue',     fmt(preview.totalRevenue)],
      ['Total Refunds',     fmt(preview.totalRefunds)],
      ['Net Revenue',       fmt(preview.netRevenue)],
      ['Avg Booking Value', fmt(preview.avgBookingValue)],
    ]
    case 'booking': return [
      ['Total Bookings',     preview.totalBookings],
      ['Confirmed',          preview.confirmedBookings],
      ['Cancelled',          preview.cancelledBookings],
      ['Cancellation Rate',  pct(preview.cancellationRate)],
    ]
    case 'occupancy': return []
    case 'performance': return []
    case 'commission': return [
      ['Gross Revenue',       fmt(preview.totalGrossRevenue)],
      ['Platform Commission', fmt(preview.totalCommission)],
      ['Hotel Earnings',      fmt(preview.totalHotelEarnings)],
      ['Avg Commission Rate', `${preview.avgCommissionRate ?? 0}%`],
    ]
    default: return []
  }
}

function getTableData(preview, type) {
  if (!preview) return { head: [], body: [] }

  switch (type) {
    case 'revenue': {
      const head = ['Hotel', 'Bookings', 'Revenue', 'Avg Value']
      const body = (preview.byHotel || []).map(r => [r.hotelName, r.bookings, fmt(r.revenue), fmt(r.avgBookingValue)])
      return { head, body }
    }
    case 'booking': {
      const head = ['Hotel', 'Total', 'Confirmed', 'Cancelled', 'Pending']
      const body = (preview.byHotel || []).map(r => [r.hotelName, r.total, r.confirmed, r.cancelled, r.pending])
      return { head, body }
    }
    case 'occupancy': {
      const head = ['Hotel', 'Location', 'Total Rooms', 'Booked Nights', 'Occupancy Rate']
      const body = (preview.hotelOccupancy || []).map(r => [r.hotelName, r.location, r.totalRooms, r.bookedNights, pct(r.occupancyRate)])
      return { head, body }
    }
    case 'performance': {
      const head = ['Hotel', 'Location', 'Stars', 'Rating', 'Bookings', 'Revenue', 'Occupancy', 'Cancel Rate']
      const body = (preview.performance || []).map(r => [
        r.hotelName, r.location, '★'.repeat(r.stars), r.rating.toFixed(1),
        r.totalBookings, fmt(r.revenue), pct(r.occupancyRate), pct(r.cancellationRate)
      ])
      return { head, body }
    }
    case 'commission': {
      const head = ['Hotel', 'Bookings', 'Gross Revenue', 'Commission', 'Hotel Earnings', 'Rate']
      const body = (preview.byHotel || []).map(r => [
        r.hotelName, r.bookings, fmt(r.grossRevenue), fmt(r.totalCommission), fmt(r.hotelEarnings), `${r.avgCommissionRate ?? 0}%`
      ])
      return { head, body }
    }
    default: return { head: [], body: [] }
  }
}

export default Reports
