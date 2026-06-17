import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { useParams, useNavigate } from 'react-router-dom'
import { Shield, ChevronLeft, ChevronRight, CheckCircle2, Users, Bed, Star, MapPin, CalendarDays, ArrowLeft, Building2 } from 'lucide-react'
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import FormSelect from '../components/FormSelect'
import RoomCategoryDetailsModal from '../components/RoomCategoryDetailsModal'
import RecommendationSection from '../components/RecommendationSection'
import { useHotelDetails } from '../hooks/queries/useHotelDetails';
import { useReviews } from '../hooks/queries/useReviews';
import { useRoomCategories } from '../hooks/queries/useRoomCategories';
import { useReviewMutation } from '../hooks/mutations/useReviewMutation';
import { useCreateBookingMutation, useCreatePaymentOrderMutation, useVerifyPaymentMutation } from '../hooks/mutations/useBookingMutations';
import { useSimilarHotels } from '../hooks/queries/useRecommendations';

function formatLocalDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function HotelDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [activeImage, setActiveImage] = useState('')
  const [selectedCategoryId, setSelectedCategoryId] = useState('')
  const [newRating, setNewRating] = useState(5)
  const [newComment, setNewComment] = useState('')
  const [activeCategoryImages, setActiveCategoryImages] = useState({})
  const [roomDetailsOpen, setRoomDetailsOpen] = useState(false)
  const [activeRoomCategory, setActiveRoomCategory] = useState(null)

  // Queries
  const { data: hotel, isLoading: loadingHotel, error: hotelError } = useHotelDetails(id)
  const { data: reviews = [] } = useReviews(id)
  const { data: roomCategories = [] } = useRoomCategories(id)
  const { mutateAsync: submitReviewMutation, isPending: submitting } = useReviewMutation()
  
  const { mutateAsync: createBooking } = useCreateBookingMutation()
  const { mutateAsync: createPaymentOrder } = useCreatePaymentOrderMutation()
  const { mutateAsync: verifyPayment } = useVerifyPaymentMutation()

  const { data: similarHotels = [], isLoading: similarLoading } = useSimilarHotels(id)

  // Sort room categories by price ascending (lowest price first)
  const sortedRoomCategories = [...roomCategories].sort((a, b) => a.pricePerNight - b.pricePerNight);

  // Combined gallery images
  const allGalleryImages = [
    ...(hotel?.images || []).map(img => ({ ...img, source: 'hotel' })),
    ...sortedRoomCategories.flatMap(cat => 
      (cat.images || []).map(img => ({ ...img, source: `room: ${cat.name}` }))
    )
  ]

  useEffect(() => {
    if (sortedRoomCategories.length > 0 && !selectedCategoryId) {
      setSelectedCategoryId(sortedRoomCategories[0].id)
    }
  }, [sortedRoomCategories, selectedCategoryId])

  useEffect(() => {
    if (hotel?.imageUrl && !activeImage) {
      setActiveImage(hotel.imageUrl)
    }
  }, [hotel, activeImage])

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id])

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
      const bookingData = await createBooking({
        hotelId: id,
        roomCategoryId: selectedCategoryId,
        checkInDate: formatLocalDate(startDate),
        checkOutDate: formatLocalDate(endDate),
        numberOfRooms: rooms
      });

      toast.info('Booking created! Initiating payment...');
      
      // Load Razorpay
      const resScript = await loadRazorpayScript();
      if (!resScript) {
        toast.error('Razorpay SDK failed to load. Are you online?');
        setBookingLoading(false);
        return;
      }

      // Create Order
      const orderData = await createPaymentOrder({ bookingId: bookingData.bookingId });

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
          try {
            await verifyPayment({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature
            });
            toast.success('Payment successful! Redirecting...');
            setTimeout(() => navigate('/bookings'), 2000);
          } catch (err) {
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

  const handleOpenRoomDetails = (category) => {
    setActiveRoomCategory(category)
    setRoomDetailsOpen(true)
  }

  const handleSelectRoomFromModal = (category) => {
    setSelectedCategoryId(category.id)
    setRoomDetailsOpen(false)
    window.setTimeout(() => {
      document.getElementById('booking-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 120)
  }

  // Removed manual fetch functions as they are handled by React Query

  const handleNext = () => {
    if (!allGalleryImages.length) return
    const currentIndex = allGalleryImages.findIndex(img => img.imageUrl === activeImage)
    const nextIndex = (currentIndex + 1) % allGalleryImages.length
    setActiveImage(allGalleryImages[nextIndex].imageUrl)
  }

  const handlePrev = () => {
    if (!allGalleryImages.length) return
    const currentIndex = allGalleryImages.findIndex(img => img.imageUrl === activeImage)
    const prevIndex = (currentIndex - 1 + allGalleryImages.length) % allGalleryImages.length
    setActiveImage(allGalleryImages[prevIndex].imageUrl)
  }

  const handleSubmitReview = async (e) => {
    e.preventDefault()
    const token = localStorage.getItem('token')
    if (!token) {
      toast.error('Please login to leave a review')
      return
    }

    try {
      await submitReviewMutation({
        hotelId: id,
        rating: newRating,
        comment: newComment
      })
      
      setNewComment('')
      setNewRating(5)
      toast.success('Review submitted successfully!')
    } catch (err) {
      // Error is handled in the mutation hook
    }
  }

  if (loadingHotel) {
    return (
      <div className="container-xl" style={{ paddingTop: '10rem', paddingBottom: '10rem', textAlign: 'center' }}>
        <div className="inline-block w-12 h-12 border-4 border-slate-200 border-t-amber-600 rounded-full animate-spin mb-6"></div>
        <p className="text-body mt-2 font-medium">Loading premium experience...</p>
      </div>
    )
  }

  if (hotelError || !hotel) {
    return (
      <div className="container-xl" style={{ paddingTop: '10rem', paddingBottom: '10rem', textAlign: 'center' }}>
        <p className="text-body mb-6 text-xl">Hotel not found.</p>
        <button
          onClick={() => navigate('/')}
          className="btn btn-primary px-8 py-3.5"
        >
          Go back to search
        </button>
      </div>
    )
  }

  const fallbackImage = `https://picsum.photos/seed/${hotel.id}/800/400`

  return (
    <div className="container-xl page-enter" style={{ paddingTop: '6rem', paddingBottom: '4rem' }}>
      {/* Back to Explore */}
      <button
        onClick={() => navigate(-1)}
        className="group flex items-center gap-2.5 text-sm font-semibold transition-colors cursor-pointer bg-transparent border-none p-0 mb-10"
        style={{ color: 'var(--color-text-muted)' }}
      >
        <span className="w-8 h-8 rounded-full border border-gray-100 flex items-center justify-center transition-all group-hover:border-amber-400 group-hover:text-amber-500">
          <ArrowLeft size={14} />
        </span>
        Back to Explore
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left Content */}
        <div className="lg:col-span-8">
          {/* Gallery */}
          <div className="relative group aspect-[16/10] w-full rounded-[2rem] overflow-hidden shadow-xl bg-white mb-6 border" style={{ borderColor: 'var(--color-border)' }}>
            <img
              src={activeImage || fallbackImage}
              alt={hotel.name}
              className="w-full h-full object-cover transition-opacity duration-500"
              onError={(e) => { e.target.src = fallbackImage }}
            />

            {/* Navigation Arrows */}
            {allGalleryImages.length > 1 && (
              <>
                <button 
                  type="button"
                  onClick={handlePrev}
                  className="absolute left-6 top-1/2 -translate-y-1/2 w-12 h-12 flex items-center justify-center rounded-2xl shadow-xl transition-all opacity-0 group-hover:opacity-100 cursor-pointer border-none"
                  style={{ background: 'rgba(255, 255, 255, 0.95)' }}
                >
                  <ChevronLeft className="text-gray-900" size={22} />
                </button>
                <button 
                  type="button"
                  onClick={handleNext}
                  className="absolute right-6 top-1/2 -translate-y-1/2 w-12 h-12 flex items-center justify-center rounded-2xl shadow-xl transition-all opacity-0 group-hover:opacity-100 cursor-pointer border-none"
                  style={{ background: 'rgba(255, 255, 255, 0.95)' }}
                >
                  <ChevronRight className="text-gray-900" size={22} />
                </button>
              </>
            )}
          </div>
          
          {allGalleryImages.length > 0 && (
            <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide mb-12">
              {allGalleryImages.map((img, idx) => (
                <button
                  key={img.id || idx}
                  onClick={() => setActiveImage(img.imageUrl)}
                  className={`flex-shrink-0 w-20 h-20 rounded-2xl overflow-hidden border-2 transition-all duration-300 relative ${
                    activeImage === img.imageUrl ? 'scale-95 shadow-md' : 'opacity-60 hover:opacity-100'
                  }`}
                  style={{ borderColor: activeImage === img.imageUrl ? 'var(--color-gold)' : 'transparent' }}
                >
                  <img src={img.imageUrl} className="w-full h-full object-cover" />
                  {img.source && img.source.startsWith('room') && (
                    <span 
                      className="absolute top-1 right-1 text-[8px] font-bold px-1.5 py-0.5 rounded bg-black/60 text-white"
                      title={img.source}
                    >
                      Room
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}

          {/* Description & Amenities */}
          <div className="space-y-12 mb-16">
            <div>
              <h2 className="text-section-title font-heading mb-4" style={{ color: 'var(--color-text-primary)' }}>
                About this property
              </h2>
              <p className="text-body text-base leading-relaxed">
                {hotel.description || 'Experience ultimate luxury and comfort at this premium destination. Perfect for both leisure and business travelers seeking exceptional service and world-class amenities.'}
              </p>
            </div>

            <div>
              <h2 className="text-section-title font-heading mb-6" style={{ color: 'var(--color-text-primary)' }}>
                Offered Amenities
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {hotel.amenities?.map((a) => (
                  <div 
                    key={a} 
                    className="flex items-center gap-3 px-6 py-4 rounded-2xl border transition-all duration-300 hover:shadow-sm"
                    style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)' }}
                  >
                    <CheckCircle2 size={16} style={{ color: 'var(--color-gold)' }} />
                    <span className="text-sm font-semibold" style={{ color: 'var(--color-text-secondary)' }}>{a}</span>
                  </div>
                ))}
              </div>
            </div>
            
            {sortedRoomCategories.length > 0 && (
              <div className="pt-4">
                <h2 className="text-section-title font-heading mb-6" style={{ color: 'var(--color-text-primary)' }}>
                  Available Rooms & Suites
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {sortedRoomCategories.map(c => (
                    <div 
                      key={c.id} 
                      className="border-2 rounded-3xl p-6 cursor-pointer transition-all duration-300 flex flex-col justify-between" 
                      style={{
                        background: 'var(--color-surface)',
                        borderColor: selectedCategoryId === c.id ? 'var(--color-gold)' : 'var(--color-border)',
                        boxShadow: selectedCategoryId === c.id ? 'var(--shadow-md)' : 'var(--shadow-sm)'
                      }}
                      onClick={() => handleOpenRoomDetails(c)}
                    >
                      <div>
                        {c.images && c.images.length > 0 ? (
                          <div className="relative w-full h-44 mb-5 rounded-2xl overflow-hidden group/img">
                            <img
                              src={c.images[activeCategoryImages[c.id] || 0]?.imageUrl}
                              alt={c.name}
                              className="w-full h-full object-cover shadow-sm transition-opacity duration-300"
                            />
                            {c.images.length > 1 && (
                              <>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    const currentIndex = activeCategoryImages[c.id] || 0;
                                    const prevIndex = (currentIndex - 1 + c.images.length) % c.images.length;
                                    setActiveCategoryImages(prev => ({ ...prev, [c.id]: prevIndex }));
                                  }}
                                  className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-xl shadow-md transition-all opacity-0 group-hover/img:opacity-100 cursor-pointer border-none bg-white/95 hover:bg-white text-slate-800 hover:text-black z-10"
                                >
                                  <ChevronLeft size={16} />
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    const currentIndex = activeCategoryImages[c.id] || 0;
                                    const nextIndex = (currentIndex + 1) % c.images.length;
                                    setActiveCategoryImages(prev => ({ ...prev, [c.id]: nextIndex }));
                                  }}
                                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-xl shadow-md transition-all opacity-0 group-hover/img:opacity-100 cursor-pointer border-none bg-white/95 hover:bg-white text-slate-800 hover:text-black z-10"
                                >
                                  <ChevronRight size={16} />
                                </button>
                                <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex gap-1.5 bg-black/40 px-2.5 py-1 rounded-full z-10">
                                  {c.images.map((_, idx) => (
                                    <span
                                      key={idx}
                                      className="w-1.5 h-1.5 rounded-full transition-all"
                                      style={{
                                        background: (activeCategoryImages[c.id] || 0) === idx ? 'white' : 'rgba(255,255,255,0.4)'
                                      }}
                                    />
                                  ))}
                                </div>
                              </>
                            )}
                          </div>
                        ) : (
                          <div className="w-full h-44 bg-gray-50 flex items-center justify-center rounded-2xl mb-5 text-gray-400 text-sm font-medium border" style={{ borderColor: 'var(--color-border-subtle)' }}>No Image</div>
                        )}
                        <h3 className="text-lg font-bold mb-1" style={{ color: 'var(--color-text-primary)' }}>{c.name}</h3>
                        <p className="text-sm leading-relaxed mb-3 line-clamp-2" style={{ color: 'var(--color-text-muted)' }}>
                          {c.description || 'Tap to view room details, amenities, and live availability.'}
                        </p>
                        <div className="text-xl font-bold mb-4" style={{ color: 'var(--color-primary)' }}>
                          ₹{c.pricePerNight.toLocaleString()} 
                          <span className="text-xs font-normal" style={{ color: 'var(--color-text-muted)' }}> / night</span>
                        </div>
                      </div>
                      <div>
                        <div className="flex gap-4 text-sm mb-5 font-medium" style={{ color: 'var(--color-text-muted)' }}>
                          <span className="flex items-center gap-1.5"><Users size={15} /> Up to {c.capacity} guests</span>
                          <span className="flex items-center gap-1.5"><Bed size={15} /> {c.totalRooms} Rooms</span>
                        </div>
                        {c.amenities && c.amenities.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-4 border-t" style={{ borderColor: 'var(--color-border-subtle)' }}>
                            {c.amenities.slice(0, 3).map((a, idx) => (
                              <span key={idx} className="text-xs px-2.5 py-1 rounded-lg font-semibold" style={{ background: 'var(--color-bg)', color: 'var(--color-text-secondary)', border: '1px solid var(--color-border-subtle)' }}>{a}</span>
                            ))}
                            {c.amenities.length > 3 && (
                              <span className="text-xs px-1.5 py-1 font-semibold" style={{ color: 'var(--color-text-light)' }}>+{c.amenities.length - 3}</span>
                            )}
                          </div>
                        )}
                        <div className="mt-4 flex items-center justify-between">
                          <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--color-text-light)' }}>
                            View details
                          </span>
                          <span className="inline-flex items-center gap-1 text-sm font-semibold" style={{ color: 'var(--color-primary)' }}>
                            Open
                            <ChevronRight size={14} />
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Reviews Section */}
          <div className="pt-12 border-t" style={{ borderColor: 'var(--color-border)' }}>
            <div className="flex items-center justify-between mb-10">
              <div>
                <h2 className="text-section-title font-heading" style={{ color: 'var(--color-text-primary)' }}>Guest Reviews</h2>
                <p className="text-xs font-bold uppercase tracking-wider mt-1" style={{ color: 'var(--color-text-light)' }}>{hotel.reviewCount} reviews so far</p>
              </div>
              <div 
                className="flex items-center gap-2.5 px-5 py-3 rounded-2xl border"
                style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)' }}
              >
                <span className="text-2xl font-bold" style={{ color: 'var(--color-primary)' }}>{hotel.rating.toFixed(1)}</span>
                <Star size={18} className="fill-amber-400 text-amber-400" />
              </div>
            </div>

            {/* Post Review Form */}
            <form 
              onSubmit={handleSubmitReview} 
              className="rounded-3xl p-8 mb-12 border"
              style={{
                background: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
                boxShadow: 'var(--shadow-md)'
              }}
            >
              <h3 className="text-base font-bold mb-4 uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>Leave a Review</h3>
              <div className="flex items-center gap-1.5 mb-6">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setNewRating(star)}
                    className="text-2xl cursor-pointer transition-transform hover:scale-110 p-0 border-none bg-transparent"
                  >
                    <Star size={24} className={star <= newRating ? 'fill-amber-400 text-amber-400' : 'text-gray-200'} />
                  </button>
                ))}
              </div>
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Share your premium stay experience..."
                required
                className="input h-32 mb-6 resize-none"
              ></textarea>
              <button
                type="submit"
                disabled={submitting}
                className="btn btn-primary px-8"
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
                  <div 
                    key={review.id} 
                    className="p-8 rounded-3xl border"
                    style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)' }}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs"
                          style={{ backgroundColor: 'rgba(30, 58, 138, 0.08)', color: 'var(--color-primary)' }}
                        >
                          {review.userName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>{review.userName}</p>
                          <p className="text-[10px] font-bold uppercase tracking-widest mt-0.5" style={{ color: 'var(--color-text-light)' }}>
                            {new Date(review.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                          </p>
                        </div>
                      </div>
                      <div className="flex text-amber-400 gap-0.5">
                        {[...Array(review.rating)].map((_, i) => <Star key={i} size={12} className="fill-amber-400 text-amber-400" />)}
                      </div>
                    </div>
                    <p className="text-body text-sm leading-relaxed">{review.comment}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Sidebar: Booking Card */}
        <div className="lg:col-span-4">
          <div 
            id="booking-panel"
            className="rounded-[2rem] border p-8 sticky top-28"
            style={{
              background: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
              boxShadow: 'var(--shadow-xl)'
            }}
          >
            <div className="flex justify-between items-start mb-6">
              <span className="badge badge-gold">
                Verified Property
              </span>
              <div 
                className="flex items-center gap-1 px-3 py-1 rounded-lg border text-xs font-bold"
                style={{ background: 'var(--color-bg)', borderColor: 'var(--color-border-subtle)', color: 'var(--color-text-primary)' }}
              >
                <Star size={13} className="text-amber-500 fill-amber-500" />
                <span>{hotel.rating.toFixed(1)}</span>
              </div>
            </div>

            <h1 className="text-2xl font-bold font-heading mb-2 leading-tight" style={{ color: 'var(--color-text-primary)' }}>{hotel.name}</h1>
            <p className="text-sm mb-8 flex items-center gap-1.5 font-medium" style={{ color: 'var(--color-text-muted)' }}>
              <MapPin size={15} style={{ color: 'var(--color-gold)' }} /> {hotel.location}
            </p>

            <div className="pt-6 border-t" style={{ borderColor: 'var(--color-border)' }}>
              <div className="flex items-end justify-between mb-8">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--color-text-light)' }}>
                    {sortedRoomCategories.length > 0 ? (selectedCategoryId ? 'Selected Room' : 'Starting from') : 'Starting from'}
                  </p>
                  <span className="text-3xl font-bold" style={{ color: 'var(--color-text-primary)' }}>
                    ₹{selectedCategoryId && sortedRoomCategories.length > 0 
                      ? sortedRoomCategories.find(c => c.id === selectedCategoryId)?.pricePerNight?.toLocaleString() 
                      : hotel.pricePerNight.toLocaleString()}
                  </span>
                  <span className="text-sm font-medium" style={{ color: 'var(--color-text-muted)' }}> / night</span>
                </div>
              </div>

              <div className="space-y-5 mb-8">
                {sortedRoomCategories.length > 0 && (
                  <div className="flex flex-col gap-1.5">
                    <FormSelect
                      label="Room Type"
                      value={selectedCategoryId}
                      onChange={id => setSelectedCategoryId(id)}
                      options={sortedRoomCategories.map(c => ({ value: c.id, label: c.name }))}
                    />
                  </div>
                )}
                <div className="flex flex-col gap-1.5">
                  <label className="input-label">Stay Dates (Range)</label>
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
                      placeholderText="Select check-in & check-out"
                      className="input cursor-pointer font-medium"
                      dateFormat="MMM dd, yyyy"
                      onKeyDown={(e) => e.preventDefault()}
                      wrapperClassName="w-full"
                      popperPlacement="bottom"
                      monthsShown={1}
                    />
                    <CalendarDays size={16} className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--color-gold)' }} />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="rooms" className="input-label">Rooms Required</label>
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
                    className="input font-medium"
                  />
                </div>
              </div>

              {hotel.cancellationType && hotel.cancellationType !== 'None' && (
                <div className="mb-6 p-4 rounded-2xl border text-xs leading-relaxed" style={{ background: 'var(--color-bg)', borderColor: 'var(--color-border-subtle)' }}>
                  <h4 className="font-bold mb-1.5 flex items-center gap-1.5 text-sm" style={{ color: 'var(--color-text-primary)' }}>
                    <Shield size={14} style={{ color: 'var(--color-gold)' }} /> Cancellation Policy
                  </h4>
                  <p style={{ color: 'var(--color-text-secondary)' }}>
                    {hotel.cancellationType === 'Free24H' && "Free cancellation up to 24 hours before check-in. Non-refundable thereafter."}
                    {hotel.cancellationType === 'Partial50' && "50% refund anytime before check-in."}
                    {hotel.cancellationType === 'NonRefundable' && "Non-refundable. You will not receive a refund if you cancel."}
                    {hotel.cancellationType === 'Custom' && (hotel.customPolicyDescription || `Custom Policy: Free cancellation up to ${hotel.customFreeCancellationDays} days before check-in, else ${hotel.customPartialRefundPercentage}% refund.`)}
                  </p>
                </div>
              )}

              {calculateTotal() > 0 && (
                <div className="mb-6 p-4 rounded-2xl flex justify-between items-center border" style={{ background: 'rgba(184, 149, 42, 0.05)', borderColor: 'rgba(184, 149, 42, 0.15)' }}>
                  <span className="font-bold text-sm" style={{ color: 'var(--color-primary)' }}>Total Pricing</span>
                  <span className="font-bold text-xl" style={{ color: 'var(--color-gold)' }}>₹{calculateTotal().toLocaleString()}</span>
                </div>
              )}

              <button
                disabled={hotel.availableRooms === 0 || bookingLoading}
                onClick={handleBooking}
                className="w-full btn btn-primary py-4 rounded-xl text-base shadow-lg"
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

      {/* ── Similar Hotels ───────────────────────────────────── */}
      <div style={{ paddingBottom: '4rem' }}>
        <RecommendationSection
          title="Similar Hotels"
          subtitle={`More properties you might like in ${hotel?.location ?? 'this area'}`}
          icon={<Building2 size={18} style={{ color: 'var(--color-primary)' }} />}
          hotels={similarHotels}
          isLoading={similarLoading}
          skeletonCount={4}
        />
      </div>

      <RoomCategoryDetailsModal
        open={roomDetailsOpen}
        category={activeRoomCategory}
        hotelName={hotel?.name}
        onClose={() => setRoomDetailsOpen(false)}
        onSelectRoom={handleSelectRoomFromModal}
      />
    </div>
  )
}

export default HotelDetails
