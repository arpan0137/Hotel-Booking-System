import { useState } from 'react'
import { toast } from 'sonner'
import { MapPin, Calendar, Bed, IndianRupee, Clock, CheckCircle2, XCircle, AlertCircle, Hotel } from 'lucide-react'
import { ConfirmationDialog } from '../components/ConfirmationDialog'
import { useUserBookings } from '../hooks/queries/useBookings'
import { useCancelBookingMutation } from '../hooks/mutations/useBookingMutations'
import { apiClient } from '../api/client'

const STATUS_CONFIG = {
  Confirmed:  { badge: 'badge-confirmed', icon: CheckCircle2,  label: 'Confirmed' },
  Pending:    { badge: 'badge-pending',   icon: Clock,          label: 'Pending Payment' },
  Completed:  { badge: 'badge-completed', icon: CheckCircle2,  label: 'Completed' },
  Cancelled:  { badge: 'badge-cancelled', icon: XCircle,        label: 'Cancelled' },
}

function BookingSkeleton() {
  return (
    <div className="card p-6">
      <div className="flex flex-col md:flex-row gap-6">
        <div className="flex-1 space-y-3">
          <div className="skeleton h-5 w-2/5 rounded" />
          <div className="skeleton h-3.5 w-1/4 rounded" />
          <div className="skeleton h-10 w-3/5 rounded-xl" />
        </div>
        <div className="flex flex-col items-end gap-3">
          <div className="skeleton h-7 w-24 rounded" />
          <div className="skeleton h-6 w-20 rounded-full" />
        </div>
      </div>
    </div>
  )
}

function Bookings() {
  const { data: bookings = [], isLoading: loading, isError } = useUserBookings()
  const { mutateAsync: cancelBooking } = useCancelBookingMutation()

  const [previewLoadingId, setPreviewLoadingId] = useState(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [dialogState, setDialogState] = useState({ id: null, refundAmount: 0, totalPrice: 0, loading: false })

  const handleCancelClick = async (id) => {
    try {
      setPreviewLoadingId(id)
      const { data } = await apiClient.get(`/api/bookings/${id}/refund-preview`)
      setDialogState({ id, refundAmount: data.refundAmount, totalPrice: data.totalPrice, loading: false })
      setDialogOpen(true)
      setPreviewLoadingId(null)
    } catch {
      toast.error('Error fetching refund preview.')
      setPreviewLoadingId(null)
    }
  }

  const confirmCancellation = async () => {
    const id = dialogState.id
    if (!id) return
    setDialogState(prev => ({ ...prev, loading: true }))
    try {
      await cancelBooking(id)
      setDialogOpen(false)
    } catch {
      // handled in mutation
    } finally {
      setDialogState(prev => ({ ...prev, loading: false }))
    }
  }

  const formatDate = (dateStr) =>
    new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

  const getNights = (checkIn, checkOut) => {
    const diff = new Date(checkOut) - new Date(checkIn)
    return Math.ceil(diff / (1000 * 60 * 60 * 24))
  }

  if (loading) {
    return (
      <div className="container-md pt-24 pb-16 page-enter">
        <div className="mb-10">
          <div className="skeleton h-8 w-48 rounded mb-2" />
          <div className="skeleton h-4 w-32 rounded" />
        </div>
        <div className="flex flex-col gap-4">
          {[1, 2, 3].map(n => <BookingSkeleton key={n} />)}
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="container-md pt-24 pb-16 text-center page-enter">
        <div
          className="w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center"
          style={{ background: '#FEF2F2' }}
          aria-hidden="true"
        >
          <AlertCircle size={24} style={{ color: '#DC2626' }} />
        </div>
        <h2 className="text-section-title mb-2" style={{ color: 'var(--color-text-primary)' }}>Could not load bookings</h2>
        <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Please try refreshing the page.</p>
      </div>
    )
  }

  return (
    <div className="container-md pt-24 pb-16 page-enter">

      {/* Page Header */}
      <div className="mb-10">
        <span className="section-label">Your Journey</span>
        <h1 className="text-page-title" style={{ color: 'var(--color-text-primary)' }}>My Bookings</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--color-text-muted)' }}>
          {bookings.length} {bookings.length === 1 ? 'booking' : 'bookings'} in total
        </p>
      </div>

      {/* Empty State */}
      {bookings.length === 0 && (
        <div
          className="text-center py-24 rounded-2xl"
          style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}
        >
          <div
            className="w-16 h-16 rounded-2xl mx-auto mb-5 flex items-center justify-center"
            style={{ background: '#EEF2FF' }}
            aria-hidden="true"
          >
            <Hotel size={28} style={{ color: 'var(--color-primary)' }} />
          </div>
          <h3 className="text-section-title mb-2" style={{ color: 'var(--color-text-primary)' }}>No bookings yet</h3>
          <p className="text-sm mb-8 max-w-xs mx-auto" style={{ color: 'var(--color-text-muted)' }}>
            You haven't made any bookings. Find your perfect stay to get started.
          </p>
          <a href="/" className="btn btn-primary">Explore Hotels</a>
        </div>
      )}

      {/* Booking Cards */}
      {bookings.length > 0 && (
        <div className="flex flex-col gap-4">
          {bookings.map(b => {
            const cfg = STATUS_CONFIG[b.status] || { badge: 'badge-primary', icon: AlertCircle, label: b.status }
            const StatusIcon = cfg.icon
            const nights = getNights(b.checkInDate, b.checkOutDate)
            const canCancel = b.status === 'Pending' || b.status === 'Confirmed'

            return (
              <article
                key={b.id}
                className="card p-6 transition-all"
                style={{ borderRadius: 'var(--radius-xl)' }}
              >
                <div className="flex flex-col md:flex-row gap-6 md:items-start">

                  {/* Left — Details */}
                  <div className="flex-1 min-w-0">
                    {/* Hotel name & room type */}
                    <div className="flex items-start gap-3 mb-3">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                        style={{ background: '#EEF2FF' }}
                        aria-hidden="true"
                      >
                        <Hotel size={18} style={{ color: 'var(--color-primary)' }} />
                      </div>
                      <div>
                        <h2 className="text-card-title leading-tight" style={{ color: 'var(--color-text-primary)' }}>
                          {b.hotelName}
                        </h2>
                        <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
                          {b.roomCategoryName}
                        </p>
                      </div>
                    </div>

                    {/* Location */}
                    <div className="flex items-center gap-1.5 mb-4">
                      <MapPin size={12} style={{ color: 'var(--color-gold)' }} />
                      <span className="text-sm" style={{ color: 'var(--color-text-muted)' }}>{b.location}</span>
                    </div>

                    {/* Date & Rooms strip */}
                    <div
                      className="flex flex-wrap items-center gap-4 px-4 py-3 rounded-xl text-sm"
                      style={{ background: 'var(--color-bg-alt)', border: '1px solid var(--color-border-subtle)' }}
                    >
                      <div className="flex items-center gap-2">
                        <Calendar size={13} style={{ color: 'var(--color-primary)' }} />
                        <span style={{ color: 'var(--color-text-secondary)' }}>
                          <strong>{formatDate(b.checkInDate)}</strong>
                          <span className="mx-2" style={{ color: 'var(--color-text-light)' }}>→</span>
                          <strong>{formatDate(b.checkOutDate)}</strong>
                        </span>
                      </div>
                      <div
                        className="w-px h-4"
                        style={{ background: 'var(--color-border)' }}
                        aria-hidden="true"
                      />
                      <div className="flex items-center gap-1.5">
                        <Bed size={13} style={{ color: 'var(--color-primary)' }} />
                        <span className="font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                          {b.numberOfRooms} {b.numberOfRooms === 1 ? 'room' : 'rooms'}
                        </span>
                      </div>
                      <span className="text-xs" style={{ color: 'var(--color-text-light)' }}>
                        {nights} {nights === 1 ? 'night' : 'nights'}
                      </span>
                    </div>
                  </div>

                  {/* Right — Price, Status, Actions */}
                  <div className="flex flex-row md:flex-col items-center md:items-end gap-3 justify-between md:justify-start shrink-0">
                    {/* Price */}
                    <div className="text-right">
                      <span className="text-xs font-medium block mb-0.5" style={{ color: 'var(--color-text-muted)' }}>Total paid</span>
                      <div className="flex items-baseline gap-0.5">
                        <IndianRupee size={15} style={{ color: 'var(--color-text-primary)' }} />
                        <span className="text-xl font-bold" style={{ color: 'var(--color-text-primary)' }}>
                          {b.totalPrice.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>

                    {/* Status Badge */}
                    <span className={`badge ${cfg.badge} flex items-center gap-1.5`}>
                      <StatusIcon size={10} />
                      {cfg.label}
                    </span>

                    {/* Refund info */}
                    {b.status === 'Cancelled' && b.refundAmount !== undefined && (
                      <div
                        className="text-xs px-3 py-1.5 rounded-lg text-right"
                        style={{ background: '#FEF9C3', color: '#A16207' }}
                      >
                        Refund: ₹{b.refundAmount.toLocaleString('en-IN')}
                      </div>
                    )}

                    {/* Cancel Button */}
                    {canCancel && (
                      <button
                        onClick={() => handleCancelClick(b.id)}
                        disabled={previewLoadingId === b.id}
                        className="btn btn-danger btn-sm"
                        style={{ borderRadius: 'var(--radius-md)' }}
                      >
                        {previewLoadingId === b.id
                          ? <span className="flex items-center gap-1.5">
                              <span className="w-3 h-3 border-2 border-red-300 border-t-red-600 rounded-full animate-spin" />
                              Checking…
                            </span>
                          : 'Cancel Booking'
                        }
                      </button>
                    )}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {/* Cancellation Dialog */}
      <ConfirmationDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="Cancel this booking?"
        description={
          dialogState.refundAmount > 0
            ? `You'll receive a refund of ₹${dialogState.refundAmount.toLocaleString('en-IN')}. This action cannot be undone.`
            : `This booking is non-refundable. You will not receive any refund. This action cannot be undone.`
        }
        confirmText="Yes, Cancel Booking"
        cancelText="Keep My Booking"
        onConfirm={confirmCancellation}
        loading={dialogState.loading}
      />
    </div>
  )
}

export default Bookings
