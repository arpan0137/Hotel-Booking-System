import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Plus, Trash2, Pencil, Layers, Hotel, MapPin, Star, IndianRupee, ImagePlus, X } from 'lucide-react'
import { ConfirmationDialog } from '../components/ConfirmationDialog'
import FormSelect from '../components/FormSelect'
import { useMyHotels } from '../hooks/queries/useDashboard'
import { useCreateHotelMutation, useUpdateHotelMutation, useDeleteHotelMutation, useUploadHotelImageMutation } from '../hooks/mutations/useHotelMutations'

const STAR_OPTIONS = [1,2,3,4,5].map(n => ({ value: n, label: `${n} Star${n > 1 ? 's' : ''}` }))

const CANCELLATION_TYPES = [
  { value: 'Free24H', label: 'Free cancellation (24h before check-in)' },
  { value: 'Partial50', label: '50% refund anytime' },
  { value: 'NonRefundable', label: 'Non-refundable' },
  { value: 'Custom', label: 'Custom Policy' },
]

const DEFAULT_FORM = {
  id: null, name: '', location: '', pricePerNight: '', availableRooms: '',
  description: '', amenities: '', starCategory: 3,
  cancellationType: 'Free24H', customFreeCancellationDays: 1,
  customPartialRefundPercentage: 50, customPolicyDescription: '', images: []
}

function InputField({ label, id, required, ...props }) {
  return (
    <div>
      <label htmlFor={id} className="input-label">{label}{required && ' *'}</label>
      <input id={id} required={required} className="input mt-1" {...props} />
    </div>
  )
}

function HotelAdminDashboard() {
  const navigate = useNavigate()
  const { data: hotels = [], isLoading: loading } = useMyHotels()
  const { mutateAsync: createHotel } = useCreateHotelMutation()
  const { mutateAsync: updateHotel } = useUpdateHotelMutation()
  const { mutateAsync: deleteHotel } = useDeleteHotelMutation()
  const { mutateAsync: uploadImage } = useUploadHotelImageMutation()

  const [showModal, setShowModal] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deleteDialogData, setDeleteDialogData] = useState({ id: null, loading: false })
  const [formData, setFormData] = useState(DEFAULT_FORM)

  const handleInput = e => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files)
    if (!files.length) return
    setUploadingImage(true)
    try {
      const uploaded = []
      for (const file of files) {
        const data = await uploadImage(file)
        uploaded.push({ imageUrl: data.imageUrl, publicId: data.publicId, isPrimary: formData.images.length === 0 && uploaded.length === 0 })
      }
      setFormData(prev => ({ ...prev, images: [...prev.images, ...uploaded] }))
      toast.success(`${uploaded.length} image(s) uploaded.`)
    } catch { toast.error('Image upload failed.') }
    finally { setUploadingImage(false) }
  }

  const removeImage = publicId => setFormData(prev => ({ ...prev, images: prev.images.filter(i => i.publicId !== publicId) }))
  const setPrimary = publicId => setFormData(prev => ({ ...prev, images: prev.images.map(i => ({ ...i, isPrimary: i.publicId === publicId })) }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    const payload = {
      ...formData,
      pricePerNight: Number(formData.pricePerNight),
      availableRooms: Number(formData.availableRooms),
      starCategory: Number(formData.starCategory),
      customFreeCancellationDays: Number(formData.customFreeCancellationDays),
      customPartialRefundPercentage: Number(formData.customPartialRefundPercentage),
      images: formData.images.map(({ imageUrl, publicId, isPrimary }) => ({ imageUrl, publicId, isPrimary }))
    }
    try {
      if (isEditing) { await updateHotel({ id: formData.id, ...payload }); toast.success('Hotel updated!') }
      else { await createHotel(payload); toast.success('Hotel created!') }
      setShowModal(false); setFormData(DEFAULT_FORM); setIsEditing(false)
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to save hotel.') }
  }

  const openEdit = (h) => {
    setFormData({ id: h.id, name: h.name, location: h.location, pricePerNight: h.pricePerNight, availableRooms: h.availableRooms, description: h.description || '', amenities: h.amenities ? h.amenities.join(', ') : '', starCategory: h.starCategory || 3, cancellationType: h.cancellationType || 'Free24H', customFreeCancellationDays: h.customFreeCancellationDays || 1, customPartialRefundPercentage: h.customPartialRefundPercentage || 50, customPolicyDescription: h.customPolicyDescription || '', images: h.images || [] })
    setIsEditing(true); setShowModal(true)
  }

  const confirmDelete = async () => {
    setDeleteDialogData(p => ({ ...p, loading: true }))
    try { await deleteHotel(deleteDialogData.id); toast.success('Hotel deleted.'); setDeleteDialogOpen(false) }
    catch { toast.error('Error deleting hotel.') }
    finally { setDeleteDialogData(p => ({ ...p, loading: false })) }
  }

  return (
    <div className="container-xl pt-24 pb-16 page-enter">

      {/* Header */}
      <div className="flex items-start justify-between mb-10 gap-4 flex-wrap">
        <div>
          <span className="section-label">Hotel Admin</span>
          <h1 className="text-page-title" style={{ color: 'var(--color-text-primary)' }}>My Hotels</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--color-text-muted)' }}>
            {loading ? 'Loading…' : `${hotels.length} ${hotels.length === 1 ? 'property' : 'properties'} managed`}
          </p>
        </div>
        <button
          onClick={() => { setFormData(DEFAULT_FORM); setIsEditing(false); setShowModal(true) }}
          className="btn btn-primary flex items-center gap-2"
          id="add-hotel-btn"
        >
          <Plus size={16} /> Add Hotel
        </button>
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <div className="rounded-xl overflow-hidden border" style={{ borderColor: 'var(--color-border)' }}>
          {[1, 2, 3].map(n => (
            <div key={n} className="flex items-center gap-4 p-5 border-b" style={{ borderColor: 'var(--color-border-subtle)' }}>
              <div className="skeleton w-14 h-14 rounded-xl shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="skeleton h-4 w-1/3 rounded" />
                <div className="skeleton h-3 w-1/4 rounded" />
              </div>
              <div className="skeleton h-8 w-24 rounded-lg" />
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && hotels.length === 0 && (
        <div
          className="text-center py-24 rounded-2xl"
          style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}
        >
          <div className="w-16 h-16 rounded-2xl mx-auto mb-5 flex items-center justify-center" style={{ background: '#EEF2FF' }}>
            <Hotel size={28} style={{ color: 'var(--color-primary)' }} />
          </div>
          <h3 className="text-section-title mb-2" style={{ color: 'var(--color-text-primary)' }}>No hotels yet</h3>
          <p className="text-sm mb-8 max-w-xs mx-auto" style={{ color: 'var(--color-text-muted)' }}>
            Add your first property to start receiving bookings.
          </p>
          <button onClick={() => { setFormData(DEFAULT_FORM); setIsEditing(false); setShowModal(true) }} className="btn btn-primary">
            <Plus size={15} /> Add First Hotel
          </button>
        </div>
      )}

      {/* Hotels Table */}
      {!loading && hotels.length > 0 && (
        <div className="rounded-xl overflow-hidden" style={{ border: '1px solid var(--color-border)', background: 'var(--color-surface)' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Hotel</th>
                <th>Location</th>
                <th>Price / Night</th>
                <th>Rooms</th>
                <th>Rating</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {hotels.map(h => (
                <tr key={h.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <img
                        src={h.imageUrl || `https://picsum.photos/seed/${h.id}/80/80`}
                        alt={h.name}
                        className="w-12 h-12 rounded-xl object-cover shrink-0"
                        onError={e => { e.target.src = `https://picsum.photos/seed/${h.id}/80/80` }}
                      />
                      <div>
                        <p className="font-semibold text-sm" style={{ color: 'var(--color-text-primary)' }}>{h.name}</p>
                        <div className="flex items-center gap-0.5 mt-0.5">
                          {[...Array(Math.min(h.starCategory || 3, 5))].map((_, i) => (
                            <Star key={i} size={9} style={{ color: 'var(--color-gold)', fill: 'var(--color-gold)' }} />
                          ))}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="flex items-center gap-1.5 text-sm">
                      <MapPin size={12} style={{ color: 'var(--color-gold)' }} />
                      {h.location}
                    </span>
                  </td>
                  <td>
                    <span className="flex items-center gap-0.5 font-semibold text-sm" style={{ color: 'var(--color-primary)' }}>
                      <IndianRupee size={12} />
                      {h.pricePerNight?.toLocaleString('en-IN')}
                    </span>
                  </td>
                  <td>
                    <span className="font-medium text-sm" style={{ color: 'var(--color-text-secondary)' }}>{h.availableRooms}</span>
                  </td>
                  <td>
                    <span className="flex items-center gap-1 text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                      <Star size={12} className="fill-yellow-400 text-yellow-400" />
                      {h.rating?.toFixed(1)}
                    </span>
                  </td>
                  <td className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => navigate(`/hotel-admin/rooms/${h.id}`)}
                        className="btn btn-sm flex items-center gap-1.5"
                        style={{ background: '#EEF2FF', color: 'var(--color-primary)', borderRadius: 'var(--radius-md)' }}
                        onMouseEnter={e => e.currentTarget.style.background = '#DBEAFE'}
                        onMouseLeave={e => e.currentTarget.style.background = '#EEF2FF'}
                        title="Manage Rooms"
                      >
                        <Layers size={12} /> Rooms
                      </button>
                      <button
                        onClick={() => openEdit(h)}
                        className="btn btn-sm flex items-center gap-1.5"
                        style={{ background: 'var(--color-bg-alt)', color: 'var(--color-text-secondary)', borderRadius: 'var(--radius-md)' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'var(--color-border)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'var(--color-bg-alt)'}
                        title="Edit Hotel"
                      >
                        <Pencil size={12} /> Edit
                      </button>
                      <button
                        onClick={() => { setDeleteDialogData({ id: h.id, loading: false }); setDeleteDialogOpen(true) }}
                        className="btn btn-danger btn-sm"
                        style={{ borderRadius: 'var(--radius-md)' }}
                        title="Delete Hotel"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div
          className="fixed inset-0 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)', zIndex: 9999 }}
          onClick={e => { if (e.target === e.currentTarget) { setShowModal(false); setFormData(DEFAULT_FORM); setIsEditing(false) }}}
        >
          <div
            className="w-full max-w-2xl rounded-2xl flex flex-col"
            style={{ background: 'var(--color-surface)', maxHeight: '90vh', boxShadow: 'var(--shadow-2xl)' }}
          >
            {/* Modal Header */}
            <div
              className="flex items-center justify-between px-6 py-5 border-b shrink-0"
              style={{ borderColor: 'var(--color-border)' }}
            >
              <div>
                <h2 className="font-heading text-xl font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                  {isEditing ? 'Edit Hotel' : 'Add New Hotel'}
                </h2>
                <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
                  Fill in the details below
                </p>
              </div>
              <button
                onClick={() => { setShowModal(false); setFormData(DEFAULT_FORM); setIsEditing(false) }}
                className="w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer border-none transition-colors"
                style={{ background: 'var(--color-bg-alt)', color: 'var(--color-text-muted)' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--color-border)'}
                onMouseLeave={e => e.currentTarget.style.background = 'var(--color-bg-alt)'}
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmit} className="overflow-y-auto flex-1">
              <div className="p-6 space-y-6">

                {/* Basic Info Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <InputField id="h-name" label="Hotel Name" name="name" required value={formData.name} onChange={handleInput} placeholder="Grand Palace Hotel" />
                  <InputField id="h-location" label="Location" name="location" required value={formData.location} onChange={handleInput} placeholder="Mumbai, Maharashtra" />
                  <InputField id="h-price" label="Price per Night (₹)" type="number" id="h-price" name="pricePerNight" required value={formData.pricePerNight} onChange={handleInput} placeholder="3000" />
                  <InputField id="h-rooms" label="Available Rooms" type="number" name="availableRooms" required value={formData.availableRooms} onChange={handleInput} placeholder="20" />
                  <div>
                    <FormSelect
                      label="Star Category"
                      value={formData.starCategory}
                      onChange={v => setFormData(prev => ({ ...prev, starCategory: v }))}
                      options={STAR_OPTIONS}
                    />
                  </div>
                  <InputField id="h-amenities" label="Amenities (comma-separated)" name="amenities" value={formData.amenities} onChange={handleInput} placeholder="WiFi, Pool, Gym, Spa" />
                </div>

                {/* Description */}
                <div>
                  <label htmlFor="h-desc" className="input-label">Description *</label>
                  <textarea
                    id="h-desc"
                    name="description"
                    required
                    value={formData.description}
                    onChange={handleInput}
                    rows={3}
                    placeholder="Describe your property…"
                    className="input mt-1 resize-none"
                    style={{ lineHeight: '1.6' }}
                  />
                </div>

                {/* Cancellation Policy */}
                <div
                  className="rounded-xl p-4"
                  style={{ background: 'var(--color-bg-alt)', border: '1px solid var(--color-border-subtle)' }}
                >
                  <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--color-text-primary)' }}>Cancellation Policy</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <FormSelect
                        label="Policy Type"
                        value={formData.cancellationType}
                        onChange={v => setFormData(prev => ({ ...prev, cancellationType: v }))}
                        options={CANCELLATION_TYPES}
                      />
                    </div>
                    {formData.cancellationType === 'Custom' && (
                      <>
                        <InputField id="h-free-days" label="Free Cancel Days (before check-in)" type="number" name="customFreeCancellationDays" value={formData.customFreeCancellationDays} onChange={handleInput} min="0" />
                        <InputField id="h-refund-pct" label="Partial Refund %" type="number" name="customPartialRefundPercentage" value={formData.customPartialRefundPercentage} onChange={handleInput} min="0" max="100" />
                        <div className="md:col-span-2">
                          <label htmlFor="h-policy-desc" className="input-label">Policy Description</label>
                          <input id="h-policy-desc" name="customPolicyDescription" value={formData.customPolicyDescription} onChange={handleInput} placeholder="e.g. Full refund before 48h, 20% thereafter" className="input mt-1" />
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Images */}
                <div>
                  <span className="input-label mb-2 block">Hotel Images</span>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 mb-3">
                    {formData.images.map((img, idx) => (
                      <div key={idx} className="relative group aspect-square rounded-xl overflow-hidden border" style={{ borderColor: 'var(--color-border)' }}>
                        <img src={img.imageUrl} className="w-full h-full object-cover" alt="" />
                        <div className="absolute inset-0 flex items-center justify-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity" style={{ background: 'rgba(0,0,0,0.45)' }}>
                          <button type="button" onClick={() => setPrimary(img.publicId)}
                            className="p-1.5 rounded-full cursor-pointer border-none"
                            style={{ background: img.isPrimary ? 'var(--color-gold)' : 'rgba(255,255,255,0.9)', color: img.isPrimary ? 'white' : '#333' }}
                            title="Set as primary"
                          >
                            <Star size={12} />
                          </button>
                          <button type="button" onClick={() => removeImage(img.publicId)}
                            className="p-1.5 rounded-full cursor-pointer border-none"
                            style={{ background: 'rgba(255,255,255,0.9)', color: '#DC2626' }}
                            title="Remove"
                          >
                            <X size={12} />
                          </button>
                        </div>
                        {img.isPrimary && (
                          <div className="absolute top-1 left-1 text-[9px] font-bold px-1.5 py-0.5 rounded-full" style={{ background: 'var(--color-gold)', color: 'white' }}>Main</div>
                        )}
                      </div>
                    ))}
                    <label
                      className="aspect-square rounded-xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-colors"
                      style={{ borderColor: 'var(--color-border)', background: 'var(--color-bg-alt)' }}
                      onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--color-primary)'}
                      onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--color-border)'}
                    >
                      <ImagePlus size={18} style={{ color: 'var(--color-text-muted)', marginBottom: '4px' }} />
                      <span className="text-[10px] font-medium" style={{ color: 'var(--color-text-muted)' }}>Add Photo</span>
                      <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="hidden" />
                    </label>
                  </div>
                  {uploadingImage && (
                    <p className="text-xs flex items-center gap-1.5" style={{ color: 'var(--color-primary)' }}>
                      <span className="w-3 h-3 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
                      Uploading photos…
                    </p>
                  )}
                </div>
              </div>

              {/* Modal Footer */}
              <div
                className="flex justify-end gap-3 px-6 py-4 border-t shrink-0"
                style={{ borderColor: 'var(--color-border)', background: 'var(--color-bg-alt)' }}
              >
                <button type="button" onClick={() => { setShowModal(false); setFormData(DEFAULT_FORM); setIsEditing(false) }} className="btn btn-ghost">
                  Cancel
                </button>
                <button type="submit" disabled={uploadingImage} className="btn btn-primary flex items-center gap-2">
                  {isEditing ? 'Save Changes' : 'Create Hotel'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmationDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Delete this hotel?"
        description="This will permanently delete the hotel and all associated images. This action cannot be undone."
        confirmText="Delete Hotel"
        cancelText="Cancel"
        onConfirm={confirmDelete}
        loading={deleteDialogData.loading}
      />
    </div>
  )
}

export default HotelAdminDashboard
