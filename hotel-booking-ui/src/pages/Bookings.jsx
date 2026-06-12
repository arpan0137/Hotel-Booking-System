import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { MapPin } from 'lucide-react'
import { ConfirmationDialog } from '../components/ConfirmationDialog'

const statusColor = {
  Confirmed: 'bg-green-100 text-green-700',
  Pending: 'bg-yellow-100 text-yellow-700',
  Completed: 'bg-indigo-100 text-indigo-700',
  Cancelled: 'bg-red-100 text-red-700'
}

function Bookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [previewLoadingId, setPreviewLoadingId] = useState(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [dialogState, setDialogState] = useState({ id: null, refundAmount: 0, loading: false })

  useEffect(() => {
    const fetchBookings = async () => {
      const token = localStorage.getItem('token')
      if (!token) {
        setError('Please login to view your bookings.')
        setLoading(false)
        return
      }

      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/bookings/my-bookings`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })
        if (!res.ok) throw new Error('Failed to fetch bookings')
        const data = await res.json()
        setBookings(data)
      } catch (err) {
        setError('Could not load bookings.')
      } finally {
        setLoading(false)
      }
    }

    fetchBookings()
  }, [])

  const handleCancelClick = async (id) => {
    try {
      setPreviewLoadingId(id);
      const token = localStorage.getItem('token');
      const previewRes = await fetch(`${import.meta.env.VITE_API_URL}/api/bookings/${id}/refund-preview`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!previewRes.ok) {
        toast.error('Could not calculate refund amount. Cancellation aborted.');
        setPreviewLoadingId(null);
        return;
      }
      const previewData = await previewRes.json();
      setDialogState({ id, refundAmount: previewData.refundAmount, loading: false });
      setDialogOpen(true);
      setPreviewLoadingId(null);
    } catch (err) {
      toast.error('Error fetching refund amount.');
      setPreviewLoadingId(null);
    }
  }

  const confirmCancellation = async () => {
    const id = dialogState.id;
    if (!id) return;
    setDialogState(prev => ({ ...prev, loading: true }));
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/bookings/${id}/cancel`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(`Booking cancelled. Refund of ₹${data.refundAmount.toLocaleString()} will be processed.`);
        setBookings(prev => prev.map(b => b.id === id ? { ...b, status: 'Cancelled', refundAmount: data.refundAmount } : b));
        setDialogOpen(false);
      } else {
        toast.error(data.message || 'Failed to cancel booking.');
      }
    } catch (err) {
      toast.error('Error cancelling booking.');
    } finally {
      setDialogState(prev => ({ ...prev, loading: false }));
    }
  }

  if (loading) return <div className="text-center py-40">Loading bookings...</div>
  if (error) return <div className="text-center py-40 text-red-500">{error}</div>

  return (
    <div className="max-w-4xl mx-auto px-6 py-12 min-h-screen pt-32">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">My Bookings</h1>
      <p className="text-gray-500 text-sm mb-10">Your hotel booking history</p>

      {bookings.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-gray-100 shadow-sm">
          <p className="text-gray-500">You have no bookings yet.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {bookings.map((b) => (
            <div key={b.id} className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-indigo-200 transition-colors">
              <div>
                <h2 className="font-bold text-gray-900 text-lg mb-1">{b.hotelName}</h2>
                <p className="text-sm text-gray-500 mb-2 flex items-center gap-1"><MapPin size={14} className="text-gray-400" /> {b.location}</p>
                <p className="text-xs font-semibold text-indigo-600 mb-4 bg-indigo-50 px-2 py-1 rounded w-fit">{b.roomCategoryName}</p>
                <div className="flex items-center gap-4 text-sm text-gray-600 bg-gray-50 px-4 py-2 rounded-xl w-fit">
                  <span><strong>In:</strong> {new Date(b.checkInDate).toLocaleDateString()}</span>
                  <span>→</span>
                  <span><strong>Out:</strong> {new Date(b.checkOutDate).toLocaleDateString()}</span>
                  <span className="border-l border-gray-300 pl-4"><strong>Rooms:</strong> {b.numberOfRooms}</span>
                </div>
              </div>
              <div className="flex flex-row md:flex-col items-center md:items-end gap-3 justify-between">
                <span className="text-indigo-600 font-bold text-2xl">₹{b.totalPrice.toLocaleString()}</span>
                <span className={`text-[10px] font-bold px-4 py-1.5 rounded-full uppercase tracking-widest ${statusColor[b.status] || 'bg-gray-100 text-gray-600'}`}>
                  {b.status}
                </span>
                {b.status === 'Cancelled' && b.refundAmount !== undefined && (
                  <span className="text-xs font-medium text-gray-500">
                    Refund: ₹{b.refundAmount.toLocaleString()}
                  </span>
                )}
                {(b.status === 'Pending' || b.status === 'Confirmed') && (
                  <button 
                    onClick={() => handleCancelClick(b.id)}
                    disabled={previewLoadingId === b.id}
                    className="bg-red-50 hover:bg-red-100 text-red-600 px-6 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer border-none shadow-sm disabled:opacity-50"
                  >
                    {previewLoadingId === b.id ? 'Processing...' : 'Cancel Booking'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      <ConfirmationDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="Cancel Booking"
        description={`Refund Amount: ₹${dialogState.refundAmount.toLocaleString()}.\nThis action cannot be undone.`}
        confirmText="Cancel Booking"
        cancelText="Keep Booking"
        onConfirm={confirmCancellation}
        loading={dialogState.loading}
      />
    </div>
  )
}

export default Bookings
