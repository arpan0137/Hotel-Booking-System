import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { useParams, useNavigate } from 'react-router-dom'
import { Shield, ChevronLeft, ChevronRight, CheckCircle2, Users, Bed, Star, MapPin, CalendarDays, ArrowLeft } from 'lucide-react'
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

function HotelDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [hotel, setHotel] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeImage, setActiveImage] = useState('')
  const [reviews, setReviews] = useState([])
  const [roomCategories, setRoomCategories] = useState([])
  const [selectedCategoryId, setSelectedCategoryId] = useState('')
  const [newRating, setNewRating] = useState(5)
  const [newComment, setNewComment] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Booking state
  const [startDate, setStartDate] = useState(null)
  const [endDate, setEndDate] = useState(null)
  const [rooms, setRooms] = useState(1)
  const [bookingLoading, setBookingLoading] = useState(false)

  const onChange = (dates) => {
    const [start, end] = dates;
    setStartDate(start);
    setEndDate(end);
  };

  const calculateTotal = () => {
    if (!startDate || !endDate || !hotel || !rooms) return 0;
    const days = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
    if (days <= 0) return 0;
    
    let price = hotel.pricePerNight;
    if (selectedCategoryId) {
      const category = roomCategories.find(c => c.id === selectedCategoryId);
      if (category) price = category.pricePerNight;
    }

    return days * price * parseInt(rooms);
  }

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const formatLocalDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const handleBooking = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      toast.error('Please login to secure your booking.');
      navigate('/login');
      return;
    }

    if (!startDate || !endDate) {
      toast.error('Please select check-in and check-out dates.');
      return;
    }

    setBookingLoading(true);

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          hotelId: id,
          roomCategoryId: selectedCategoryId,
          checkInDate: formatLocalDate(startDate),
          checkOutDate: formatLocalDate(endDate),
          numberOfRooms: rooms
        })
      });
      
      const bookingData = await res.json().catch(() => ({}));
      
      if (!res.ok) {
        toast.error(bookingData.message || 'Failed to create booking.');
        setBookingLoading(false);
        return;
      }

      toast.info('Booking created! Initiating payment...');
      
      // Load Razorpay
      const resScript = await loadRazorpayScript();
      if (!resScript) {
        toast.error('Razorpay SDK failed to load. Are you online?');
        setBookingLoading(false);
        return;
      }

      // Create Order
      const orderRes = await fetch(`${import.meta.env.VITE_API_URL}/api/payments/create-order`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ bookingId: bookingData.bookingId })
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        toast.error(orderData.message || 'Failed to initialize payment.');
        setBookingLoading(false);
        return;
      }

      // Open Razorpay Checkout
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_SstKsIq7RNMaek',
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Hotel Booking System",
        description: `Booking at ${orderData.hotelName}`,
        order_id: orderData.orderId,
        handler: async function (response) {
          toast.info('Verifying payment...');
          const verifyRes = await fetch(`${import.meta.env.VITE_API_URL}/api/payments/verify`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature
            })
          });

          if (verifyRes.ok) {
            toast.success('Payment successful! Redirecting...');
            setTimeout(() => navigate('/bookings'), 2000);
          } else {
            toast.error('Payment verification failed.');
            setBookingLoading(false);
          }
        },
        prefill: {
          name: "User",
          email: "user@example.com",
          contact: "9999999999"
        },
        theme: {
          color: "#4f46e5"
        }
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.on('payment.failed', function (response) {
        toast.error(`Payment failed: ${response.error.description}`);
        setBookingLoading(false);
      });
      
      paymentObject.open();

    } catch (err) {
      toast.error('An error occurred. Please try again.');
      setBookingLoading(false);
    }
  }

  const fetchReviews = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/reviews/hotel/${id}`)
      if (res.ok) {
        const data = await res.json()
        setReviews(data)
      }
    } catch (err) {
      console.error('Error fetching reviews:', err)
    }
  }

  const fetchRoomCategories = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/RoomCategories/Hotel/${id}`)
      if (res.ok) {
        const data = await res.json()
        setRoomCategories(data.data)
        if (data.data.length > 0) {
          setSelectedCategoryId(data.data[0].id)
        }
      }
    } catch (err) {
      console.error('Error fetching room categories:', err)
    }
  }

  useEffect(() => {
    // Scroll to top when page loads
    window.scrollTo(0, 0);

    const fetchHotel = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/hotels/${id}`)
        if (!res.ok) throw new Error('Hotel not found')
        const data = await res.json()
        setHotel(data)
        setActiveImage(data.imageUrl)
      } catch {
        setError('Hotel not found or server unavailable.')
      } finally {
        setLoading(false)
      }
    }
    fetchHotel()
    fetchReviews()
    fetchRoomCategories()
  }, [id])

  const handleNext = () => {
    if (!hotel?.images?.length) return
    const currentIndex = hotel.images.findIndex(img => img.imageUrl === activeImage)
    const nextIndex = (currentIndex + 1) % hotel.images.length
    setActiveImage(hotel.images[nextIndex].imageUrl)
  }

  const handlePrev = () => {
    if (!hotel?.images?.length) return
    const currentIndex = hotel.images.findIndex(img => img.imageUrl === activeImage)
    const prevIndex = (currentIndex - 1 + hotel.images.length) % hotel.images.length
    setActiveImage(hotel.images[prevIndex].imageUrl)
  }

  const handleSubmitReview = async (e) => {
    e.preventDefault()
    const token = localStorage.getItem('token')
    if (!token) {
      toast.error('Please login to leave a review')
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          hotelId: id,
          rating: newRating,
          comment: newComment
        })
      })

      if (res.ok) {
        setNewComment('')
        setNewRating(5)
        fetchReviews()
        // Refresh hotel details to get updated rating
        const hotelRes = await fetch(`${import.meta.env.VITE_API_URL}/api/hotels/${id}`)
        const hotelData = await hotelRes.json()
        setHotel(hotelData)
      } else {
        toast.error('Failed to submit review')
      }
    } catch (err) {
      toast.error('Error submitting review')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="text-center py-40">
        <div className="inline-block w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
        <p className="text-gray-500 mt-6 font-medium">Loading premium experience...</p>
      </div>
    )
  }

  if (error || !hotel) {
    return (
      <div className="text-center py-40">
        <p className="text-gray-500 mb-6 text-xl">{error || 'Hotel not found.'}</p>
        <button
          onClick={() => navigate('/')}
          className="bg-indigo-600 text-white px-8 py-3 rounded-2xl font-bold transition-all shadow-xl shadow-indigo-600/20 active:scale-95 cursor-pointer border-none"
        >
          Go back to search
        </button>
      </div>
    )
  }

  const fallbackImage = `https://picsum.photos/seed/${hotel.id}/800/400`

  return (
    <div className="max-w-6xl mx-auto px-6 py-32">
      {/* Back */}
      <button
        onClick={() => navigate(-1)}
        className="group flex items-center gap-2 text-sm font-bold text-gray-400 hover:text-indigo-400 mb-10 transition-colors cursor-pointer bg-transparent border-none p-0"
      >
        <span className="w-8 h-8 rounded-full border border-gray-100 flex items-center justify-center group-hover:border-indigo-400"><ArrowLeft size={16} /></span>
        Back to Explore
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left Content */}
        <div className="lg:col-span-8">
          {/* Gallery */}
          <div className="relative group aspect-[16/10] w-full rounded-[2.5rem] overflow-hidden shadow-2xl bg-white mb-6 border border-white/20">
            <img
              src={activeImage || fallbackImage}
              alt={hotel.name}
              className="w-full h-full object-cover transition-opacity duration-500"
              onError={(e) => { e.target.src = fallbackImage }}
            />

            {/* Navigation Arrows */}
            {hotel.images && hotel.images.length > 1 && (
              <>
                <button 
                   type="button"
                  onClick={handlePrev}
                  className="absolute left-6 top-1/2 -translate-y-1/2 w-12 h-12 glass hover:bg-white flex items-center justify-center rounded-2xl shadow-xl transition-all opacity-0 group-hover:opacity-100 cursor-pointer border-none"
                >
                  <ChevronLeft className="text-gray-900" size={24} />
                </button>
                <button 
                  type="button"
                  onClick={handleNext}
                  className="absolute right-6 top-1/2 -translate-y-1/2 w-12 h-12 glass hover:bg-white flex items-center justify-center rounded-2xl shadow-xl transition-all opacity-0 group-hover:opacity-100 cursor-pointer border-none"
                >
                  <ChevronRight className="text-gray-900" size={24} />
                </button>
              </>
            )}
          </div>
          
          {hotel.images && hotel.images.length > 0 && (
            <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide mb-12">
              {hotel.images.map((img, idx) => (
                <button
                  key={img.id || idx}
                  onClick={() => setActiveImage(img.imageUrl)}
                  className={`flex-shrink-0 w-24 h-24 rounded-2xl overflow-hidden border-2 transition-all duration-300 ${
                    activeImage === img.imageUrl ? 'border-indigo-600 scale-95 shadow-lg' : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={img.imageUrl} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {/* Description & Amenities */}
          <div className="space-y-12 mb-16">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">About this property</h2>
              <p className="text-gray-600 text-lg leading-relaxed font-light">
                {hotel.description || 'Experience ultimate luxury and comfort at this premium destination. Perfect for both leisure and business travelers seeking exceptional service and world-class amenities.'}
              </p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Offered Amenities</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {hotel.amenities?.map((a) => (
                  <div key={a} className="flex items-center gap-3 px-6 py-4 bg-white border border-gray-100 rounded-2xl shadow-sm">
                    <CheckCircle2 size={16} className="text-indigo-600" />
                    <span className="text-sm font-semibold text-gray-700">{a}</span>
                  </div>
                ))}
              </div>
            </div>
            
            {roomCategories.length > 0 && (
              <div className="pt-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Available Room Types</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {roomCategories.map(c => (
                    <div 
                      key={c.id} 
                      className={`border-2 ${selectedCategoryId === c.id ? 'border-indigo-500 ring-4 ring-indigo-500/10' : 'border-gray-100 hover:border-indigo-200'} rounded-3xl p-6 bg-white shadow-sm cursor-pointer transition-all`} 
                      onClick={() => setSelectedCategoryId(c.id)}
                    >
                      {c.images && c.images.length > 0 ? (
                        <img src={c.images[0].imageUrl} alt={c.name} className="w-full h-48 object-cover rounded-2xl mb-5 shadow-sm" />
                      ) : (
                        <div className="w-full h-48 bg-gray-50 flex items-center justify-center rounded-2xl mb-5 text-gray-400">No Image</div>
                      )}
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-xl font-bold text-gray-900">{c.name}</h3>
                      </div>
                      <div className="text-indigo-600 font-bold text-2xl mb-4">₹{c.pricePerNight} <span className="text-sm text-gray-400 font-normal">/ night</span></div>
                      <div className="flex gap-4 text-gray-500 text-sm mb-5 font-medium">
                        <span className="flex items-center gap-1"><Users size={16} /> Up to {c.capacity}</span>
                        <span className="flex items-center gap-1"><Bed size={16} /> {c.totalRooms} Rooms</span>
                      </div>
                      {c.amenities && c.amenities.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-50">
                          {c.amenities.slice(0, 3).map((a, idx) => (
                            <span key={idx} className="bg-gray-50 text-gray-600 text-xs px-3 py-1.5 rounded-lg font-medium">{a}</span>
                          ))}
                          {c.amenities.length > 3 && (
                            <span className="text-gray-400 text-xs px-2 py-1.5 font-medium">+{c.amenities.length - 3}</span>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Reviews Section */}
          <div className="pt-12 border-t border-gray-100">
            <div className="flex items-center justify-between mb-10">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Guest Reviews</h2>
                <p className="text-gray-500 text-sm">{hotel.reviewCount} reviews so far</p>
              </div>
              <div className="flex items-center gap-3 bg-indigo-50 px-6 py-3 rounded-2xl">
                <span className="text-2xl font-bold text-indigo-600">{hotel.rating.toFixed(1)}</span>
                <Star size={20} className="text-indigo-400 fill-indigo-400" />
              </div>
            </div>

            {/* Post Review Form */}
            <form onSubmit={handleSubmitReview} className="glass rounded-3xl p-8 mb-12 border border-white/40 shadow-xl">
              <h3 className="text-lg font-bold text-gray-800 mb-6">Leave a Review</h3>
              <div className="flex items-center gap-2 mb-6">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setNewRating(star)}
                    className={`text-2xl cursor-pointer transition-transform hover:scale-110 ${
                      star <= newRating ? 'text-yellow-400' : 'text-gray-200'
                    }`}
                  >
                    <Star size={24} className={star <= newRating ? 'fill-yellow-400' : ''} />
                  </button>
                ))}
              </div>
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Share your experience..."
                required
                className="w-full p-6 bg-white/50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-indigo-500/20 outline-none h-32 mb-6 text-sm"
              ></textarea>
              <button
                type="submit"
                disabled={submitting}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-10 py-4 rounded-xl transition-all shadow-lg shadow-indigo-600/20 disabled:bg-gray-300"
              >
                {submitting ? 'Submitting...' : 'Post Review'}
              </button>
            </form>

            {/* Reviews List */}
            <div className="space-y-6">
              {reviews.length === 0 ? (
                <p className="text-gray-400 italic text-center py-10">No reviews yet. Be the first to share your thoughts!</p>
              ) : (
                reviews.map((review) => (
                  <div key={review.id} className="bg-white p-8 rounded-3xl border border-gray-50 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-xs">
                          {review.userName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-800">{review.userName}</p>
                          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">
                            {new Date(review.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                          </p>
                        </div>
                      </div>
                      <div className="flex text-yellow-400 text-xs">
                        {[...Array(review.rating)].map((_, i) => <Star key={i} size={12} className="fill-yellow-400" />)}
                      </div>
                    </div>
                    <p className="text-gray-600 text-sm leading-relaxed">{review.comment}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Sidebar: Booking Card */}
        <div className="lg:col-span-4">
          <div className="glass rounded-[2.5rem] border border-white/40 shadow-2xl p-8">
            <div className="flex justify-between items-start mb-6">
              <span className="px-3 py-1 bg-indigo-100 text-indigo-700 text-[10px] font-bold uppercase tracking-widest rounded-lg">
                Verified Property
              </span>
              <div className="flex items-center gap-1 bg-yellow-50 px-3 py-1 rounded-lg">
                <Star size={14} className="text-yellow-500 fill-yellow-500" />
                <span className="text-gray-900 font-bold text-sm">{hotel.rating.toFixed(1)}</span>
              </div>
            </div>

            <h1 className="text-3xl font-bold text-gray-900 mb-2 leading-tight">{hotel.name}</h1>
            <p className="text-gray-500 text-sm mb-10 flex items-center gap-1 font-medium">
              <MapPin size={16} className="text-indigo-400" /> {hotel.location}
            </p>

            <div className="pt-8 border-t border-white/20">
              <div className="flex items-end justify-between mb-8">
                <div>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">
                    {roomCategories.length > 0 ? (selectedCategoryId ? 'Selected Room' : 'Starting from') : 'Starting from'}
                  </p>
                  <span className="text-4xl font-bold text-gray-900">
                    ₹{selectedCategoryId && roomCategories.length > 0 
                      ? roomCategories.find(c => c.id === selectedCategoryId)?.pricePerNight?.toLocaleString() 
                      : hotel.pricePerNight.toLocaleString()}
                  </span>
                  <span className="text-gray-400 text-sm font-medium"> / night</span>
                </div>
              </div>

              <div className="space-y-4 mb-8">
                {roomCategories.length > 0 && (
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-widest cursor-pointer">Room Type</label>
                    <div className="relative">
                      <select 
                        value={selectedCategoryId} 
                        onChange={(e) => setSelectedCategoryId(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all text-sm font-medium cursor-pointer appearance-none"
                      >
                        {roomCategories.map(c => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">▼</span>
                    </div>
                  </div>
                )}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest cursor-pointer">Stay Dates (Range)</label>
                  <div className="relative group" onClickCapture={(e) => {
                    if (!localStorage.getItem('token')) {
                      e.stopPropagation();
                      e.preventDefault();
                      toast.error('Please login to check availability and book.');
                      navigate('/login');
                    }
                  }}>
                    <DatePicker
                      selected={startDate}
                      onChange={onChange}
                      startDate={startDate}
                      endDate={endDate}
                      selectsRange
                      minDate={new Date()}
                      placeholderText="Select Check-in and Check-out"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all text-sm font-medium cursor-pointer"
                      dateFormat="MMM dd, yyyy"
                      onKeyDown={(e) => e.preventDefault()}
                      wrapperClassName="w-full"
                      popperPlacement="bottom"
                      monthsShown={1}
                    />
                    <CalendarDays size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-indigo-400 pointer-events-none" />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="rooms" className="text-xs font-bold text-gray-500 uppercase tracking-widest cursor-pointer">Rooms</label>
                  <input 
                    id="rooms"
                    type="number" 
                    min="1"
                    max={hotel.availableRooms}
                    value={rooms}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === '') setRooms('');
                      else setRooms(parseInt(val));
                    }}
                    onBlur={() => {
                      if (!rooms || rooms < 1) setRooms(1);
                    }}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all text-sm font-medium"
                  />
                </div>
              </div>

              {hotel.cancellationType && hotel.cancellationType !== 'None' && (
                <div className="mb-6 p-4 bg-gray-50 rounded-2xl border border-gray-100 text-sm">
                  <h4 className="font-bold text-gray-900 mb-2 flex items-center gap-2">
                    <Shield size={16} className="text-gray-700" /> Cancellation Policy
                  </h4>
                  <p className="text-gray-600">
                    {hotel.cancellationType === 'Free24H' && "Free cancellation up to 24 hours before check-in. Non-refundable thereafter."}
                    {hotel.cancellationType === 'Partial50' && "50% refund anytime before check-in."}
                    {hotel.cancellationType === 'NonRefundable' && "Non-refundable. You will not receive a refund if you cancel."}
                    {hotel.cancellationType === 'Custom' && (hotel.customPolicyDescription || `Custom Policy: Free cancellation up to ${hotel.customFreeCancellationDays} days before check-in, else ${hotel.customPartialRefundPercentage}% refund.`)}
                  </p>
                </div>
              )}

              {calculateTotal() > 0 && (
                <div className="mb-6 p-4 bg-indigo-50 rounded-2xl flex justify-between items-center border border-indigo-100">
                  <span className="text-indigo-900 font-semibold">Total Price</span>
                  <span className="text-indigo-700 font-bold text-xl">₹{calculateTotal().toLocaleString()}</span>
                </div>
              )}

              <button
                disabled={hotel.availableRooms === 0 || bookingLoading}
                onClick={handleBooking}
                className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-gray-300 text-white font-bold py-5 rounded-2xl transition-all shadow-xl shadow-indigo-600/20 active:scale-95 cursor-pointer border-none text-lg"
              >
                {bookingLoading ? 'Processing...' : (hotel.availableRooms > 0 ? 'Secure Booking' : 'Sold Out')}
              </button>
              
              <p className="text-center text-[10px] text-gray-400 mt-4 uppercase tracking-widest font-bold">
                Secured by Razorpay
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default HotelDetails
