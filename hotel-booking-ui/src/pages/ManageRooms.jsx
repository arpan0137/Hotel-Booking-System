import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Bed, Users, Trash2, ArrowLeft } from 'lucide-react'
import { toast } from 'sonner'
import { ConfirmationDialog } from '../components/ConfirmationDialog'
import { useHotelDetails } from '../hooks/queries/useHotelDetails'
import { useRoomCategories } from '../hooks/queries/useRoomCategories'
import { useCreateRoomCategoryMutation, useUpdateRoomCategoryMutation, useDeleteRoomCategoryMutation } from '../hooks/mutations/useRoomCategoryMutations'
import { useUploadHotelImageMutation } from '../hooks/mutations/useHotelMutations'

function ManageRooms() {
  const { hotelId } = useParams()
  const navigate = useNavigate()
  const { token } = useAuth()
  
  const { data: hotelDetails } = useHotelDetails(hotelId)
  const { data: categories = [], isLoading: loading } = useRoomCategories(hotelId)
  const { mutateAsync: createCategory } = useCreateRoomCategoryMutation(hotelId)
  const { mutateAsync: updateCategory } = useUpdateRoomCategoryMutation(hotelId)
  const { mutateAsync: deleteCategory } = useDeleteRoomCategoryMutation(hotelId)
  const { mutateAsync: uploadImage } = useUploadHotelImageMutation()

  // ── State ────────────────────────────────────────────────
  const [showModal, setShowModal] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deleteDialogData, setDeleteDialogData] = useState({ id: null, loading: false })
  const [formData, setFormData] = useState({
    id: null,
    name: '',
    description: '',
    bedType: '',
    viewType: '',
    roomSizeSqFt: '',
    pricePerNight: '',
    capacity: 2,
    amenities: '',
    totalRooms: 1,
    images: []
  })

  // ── Capacity Tracking (derived — must come after useState) ─
  const hotelCapacity = hotelDetails?.availableRooms ?? 0
  const totalAllocated = categories.reduce((sum, c) => sum + (c.totalRooms || 0), 0)
  // When editing, exclude the current category's existing rooms so its own rooms don't double-count
  const originalCategoryRooms = isEditing
    ? (categories.find(c => c.id === formData.id)?.totalRooms ?? 0)
    : 0
  const usedExcludingCurrent = totalAllocated - originalCategoryRooms
  const remainingRooms = hotelCapacity - usedExcludingCurrent
  const enteredRooms = Number(formData.totalRooms) || 0
  const isOverLimit = enteredRooms > remainingRooms

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files)
    if (files.length === 0) return

    setUploadingImage(true)
    
    try {
      const uploadedImages = []
      
      for (const file of files) {
        const data = await uploadImage(file)
        uploadedImages.push({
          imageUrl: data.imageUrl,
          publicId: data.publicId
        })
      }
      
      setFormData(prev => ({ 
        ...prev, 
        images: [...prev.images, ...uploadedImages] 
      }))
    } catch {
      console.error("Image upload failed")
    } finally {
      setUploadingImage(false)
    }
  }

  const removeImage = (publicId) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter(img => img.publicId !== publicId)
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    // ── Capacity Guard ─────────────────────────────────────
    if (isOverLimit) {
      toast.error(
        `Cannot allocate ${enteredRooms} rooms — only ${remainingRooms} room${remainingRooms === 1 ? '' : 's'} remaining out of the hotel's ${hotelCapacity} total.`
      )
      return
    }
    
    const payload = {
      name: formData.name,
      description: formData.description,
      bedType: formData.bedType,
      viewType: formData.viewType,
      roomSizeSqFt: Number(formData.roomSizeSqFt) || 0,
      pricePerNight: Number(formData.pricePerNight),
      capacity: Number(formData.capacity),
      amenities: formData.amenities,
      totalRooms: Number(formData.totalRooms),
      images: formData.images.map(img => ({
        imageUrl: img.imageUrl,
        publicId: img.publicId
      }))
    }

    try {
      if (isEditing) {
        await updateCategory({ id: formData.id, ...payload })
      } else {
        await createCategory(payload)
      }
      setShowModal(false)
      resetForm()
      toast.success(isEditing ? 'Category updated' : 'Category created')
    } catch {
      toast.error("Submit failed")
    }
  }

  const handleDeleteClick = (id) => {
    setDeleteDialogData({ id, loading: false })
    setDeleteDialogOpen(true)
  }

  const confirmDelete = async () => {
    const { id } = deleteDialogData;
    if (!id) return;
    setDeleteDialogData(prev => ({ ...prev, loading: true }))
    try {
      await deleteCategory(id)
      toast.success('Room category deleted successfully')
      setDeleteDialogOpen(false)
    } catch {
      toast.error('Error deleting room category')
    } finally {
      setDeleteDialogData(prev => ({ ...prev, loading: false }))
    }
  }

  const openEditModal = (category) => {
    setFormData({
      id: category.id,
      name: category.name,
      description: category.description || '',
      bedType: category.bedType || '',
      viewType: category.viewType || '',
      roomSizeSqFt: category.roomSizeSqFt || '',
      pricePerNight: category.pricePerNight,
      capacity: category.capacity,
      amenities: category.amenities ? category.amenities.join(', ') : '',
      totalRooms: category.totalRooms,
      images: category.images || []
    })
    setIsEditing(true)
    setShowModal(true)
  }

  const resetForm = () => {
    setFormData({
      id: null,
      name: '',
      description: '',
      bedType: '',
      viewType: '',
      roomSizeSqFt: '',
      pricePerNight: '',
      capacity: 2,
      amenities: '',
      totalRooms: 1,
      images: []
    })
    setIsEditing(false)
  }

  if (loading) {
    return (
      <div className="container-xl" style={{ paddingTop: '1.5rem', paddingBottom: '4rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
        <div className="inline-block w-12 h-12 border-4 border-slate-200 border-t-amber-600 rounded-full animate-spin mb-4"></div>
        <p className="text-sm">Loading rooms and suites...</p>
      </div>
    )
  }

  return (
    <div className="container-xl page-enter" style={{ paddingTop: '1.5rem', paddingBottom: '4rem' }}>
      <button 
        onClick={() => navigate('/hotel-admin')}
        className="mb-8 flex items-center gap-2 font-semibold transition bg-transparent border-none cursor-pointer hover:underline"
        style={{ color: 'var(--color-gold)' }}
      >
        <span className="w-8 h-8 rounded-full border border-gray-100 flex items-center justify-center hover:border-amber-400">
          <ArrowLeft size={14} />
        </span> 
        Back to Dashboard
      </button>

      <div 
        className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6 mb-12 p-8 rounded-3xl border"
        style={{
          background: 'var(--color-surface)',
          borderColor: 'var(--color-border)',
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        <div className="flex-1">
          <h1 className="text-page-title font-heading mb-2" style={{ color: 'var(--color-text-primary)' }}>
            Room Management
          </h1>
          <p className="text-body text-sm mb-4">
            {hotelDetails ? `Configure rooms & pricing for ${hotelDetails.name}` : 'Manage your room inventory'}
          </p>

          {/* Capacity Bar */}
          {hotelCapacity > 0 && (
            <div style={{ maxWidth: '340px' }}>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
                  Room Capacity
                </span>
                <span className="text-xs font-bold" style={{
                  color: totalAllocated >= hotelCapacity ? '#DC2626' : 'var(--color-text-muted)'
                }}>
                  {totalAllocated} / {hotelCapacity} allocated
                </span>
              </div>
              <div
                style={{
                  height: '6px',
                  borderRadius: '999px',
                  background: 'var(--color-border)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${Math.min((totalAllocated / hotelCapacity) * 100, 100)}%`,
                    borderRadius: '999px',
                    background: totalAllocated >= hotelCapacity ? '#DC2626'
                      : totalAllocated / hotelCapacity > 0.8 ? '#F59E0B'
                      : 'var(--color-primary)',
                    transition: 'width 0.4s ease',
                  }}
                />
              </div>
              <p className="text-xs mt-1.5" style={{
                color: totalAllocated >= hotelCapacity ? '#DC2626' : 'var(--color-text-light)'
              }}>
                {hotelCapacity - totalAllocated > 0
                  ? `${hotelCapacity - totalAllocated} rooms still unallocated`
                  : 'All rooms fully allocated across categories'}
              </p>
            </div>
          )}
        </div>
        <button 
          onClick={() => { resetForm(); setShowModal(true) }}
          disabled={hotelCapacity > 0 && totalAllocated >= hotelCapacity}
          className="btn btn-primary px-6 py-3.5 rounded-xl text-sm"
          title={hotelCapacity > 0 && totalAllocated >= hotelCapacity ? 'All rooms are allocated. Increase hotel capacity or remove a category first.' : ''}
        >
          + Add Room Category
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {categories.length === 0 ? (
          <div className="col-span-full rounded-3xl p-16 border-2 border-dashed text-center" style={{ borderColor: 'var(--color-border)', background: 'var(--color-surface)' }}>
            <div className="flex justify-center mb-5">
              <div className="w-16 h-16 rounded-full flex items-center justify-center bg-gray-50">
                <Bed size={32} style={{ color: 'var(--color-text-light)' }} />
              </div>
            </div>
            <h3 className="text-lg font-bold mb-2" style={{ color: 'var(--color-text-primary)' }}>No Room Categories</h3>
            <p className="text-body text-sm mb-6 max-w-sm mx-auto">Create your first room category to start showcasing and accepting premium bookings.</p>
            <button 
              onClick={() => { resetForm(); setShowModal(true) }}
              className="btn btn-outline"
            >
              Add First Category
            </button>
          </div>
        ) : (
          categories.map(c => (
            <div 
              key={c.id} 
              className="rounded-3xl border overflow-hidden transition-all duration-300 hover:shadow-lg flex flex-col"
              style={{
                background: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
                boxShadow: 'var(--shadow-sm)'
              }}
            >
              <div className="relative h-56 bg-slate-100 overflow-hidden">
                {c.images && c.images.length > 0 ? (
                  <img src={c.images[0].imageUrl} alt={c.name} className="w-full h-full object-cover transition-transform duration-500 hover:scale-105" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400 font-medium">No Image Uploaded</div>
                )}
                <div 
                  className="absolute top-4 right-4 backdrop-blur-md px-3 py-1.5 rounded-xl text-xs font-bold shadow-sm"
                  style={{ background: 'rgba(255,255,255,0.9)', color: 'var(--color-text-primary)' }}
                >
                  {c.totalRooms} {c.totalRooms === 1 ? 'Room' : 'Rooms'}
                </div>
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-3 gap-2">
                    <h3 className="text-lg font-bold leading-snug" style={{ color: 'var(--color-text-primary)' }}>{c.name}</h3>
                    <div className="text-right shrink-0">
                      <div className="text-xl font-bold" style={{ color: 'var(--color-primary)' }}>₹{c.pricePerNight.toLocaleString()}</div>
                      <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">per night</div>
                    </div>
                  </div>
                  <div className="flex items-center text-sm gap-4 mb-5" style={{ color: 'var(--color-text-muted)' }}>
                    <span className="flex items-center gap-1.5 font-medium"><Users size={15} /> Up to {c.capacity} Guests</span>
                    <span className="flex items-center gap-1.5 font-medium"><Bed size={15} /> {c.bedType || 'Bed not set'}</span>
                  </div>
                  <p className="text-sm leading-relaxed mb-4 line-clamp-2" style={{ color: 'var(--color-text-muted)' }}>
                    {c.description || 'Add detailed room information so guests can understand the experience at a glance.'}
                  </p>
                  <div className="flex flex-wrap gap-2 mb-5">
                    <span className="text-xs px-2.5 py-1 rounded-lg border font-medium" style={{ background: 'var(--color-bg)', borderColor: 'var(--color-border-subtle)', color: 'var(--color-text-secondary)' }}>
                      {c.viewType || 'View not set'}
                    </span>
                    <span className="text-xs px-2.5 py-1 rounded-lg border font-medium" style={{ background: 'var(--color-bg)', borderColor: 'var(--color-border-subtle)', color: 'var(--color-text-secondary)' }}>
                      {c.roomSizeSqFt ? `${c.roomSizeSqFt} sq ft` : 'Room size not set'}
                    </span>
                    <span className="text-xs px-2.5 py-1 rounded-lg border font-medium" style={{ background: 'var(--color-bg)', borderColor: 'var(--color-border-subtle)', color: 'var(--color-text-secondary)' }}>
                      {c.totalRooms} total rooms
                    </span>
                  </div>
                  
                  {c.amenities && c.amenities.length > 0 && (
                    <div className="mb-6 flex flex-wrap gap-1.5">
                      {c.amenities.slice(0, 3).map((a, i) => (
                        <span key={i} className="text-xs px-2.5 py-1 rounded-lg border font-medium" style={{ background: 'var(--color-bg)', borderColor: 'var(--color-border-subtle)', color: 'var(--color-text-secondary)' }}>
                          {a}
                        </span>
                      ))}
                      {c.amenities.length > 3 && (
                        <span className="text-xs py-1 px-1.5 font-semibold" style={{ color: 'var(--color-text-light)' }}>+{c.amenities.length - 3} more</span>
                      )}
                    </div>
                  )}
                </div>
 
                <div className="flex gap-3 pt-4 border-t" style={{ borderColor: 'var(--color-border-subtle)' }}>
                  <button 
                    onClick={() => openEditModal(c)}
                    className="btn btn-outline flex-1 py-2.5 text-xs rounded-xl"
                  >
                    Edit Details
                  </button>
                  <button 
                    onClick={() => handleDeleteClick(c.id)}
                    className="btn btn-danger flex-none py-2.5 text-xs rounded-xl"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div 
            className="rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto"
            style={{
              background: 'var(--color-surface)',
              boxShadow: 'var(--shadow-2xl)',
              border: '1px solid var(--color-border)'
            }}
          >
            <div className="p-6 border-b flex justify-between items-center sticky top-0 backdrop-blur-md z-10" style={{ borderColor: 'var(--color-border-subtle)', background: 'rgba(255,255,255,0.9)' }}>
              <h2 className="text-xl font-bold font-heading" style={{ color: 'var(--color-text-primary)' }}>{isEditing ? 'Edit Room Category' : 'Create Room Category'}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 p-2 text-2xl cursor-pointer bg-transparent border-none">×</button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="input-label">Category Name</label>
                  <input required name="name" value={formData.name} onChange={handleInputChange} placeholder="e.g. Luxury Suite" className="input" />
                </div>
                <div>
                  <label className="input-label">Price Per Night (₹)</label>
                  <input required type="number" name="pricePerNight" value={formData.pricePerNight} onChange={handleInputChange} placeholder="e.g. 7500" className="input" />
                </div>
                <div>
                  <label className="input-label">Max Guest Capacity</label>
                  <input required type="number" name="capacity" min="1" value={formData.capacity} onChange={handleInputChange} className="input" />
                </div>
                <div className="md:col-span-2">
                  <label className="input-label">Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Describe the room experience, layout, and guest highlights."
                    className="input resize-none"
                    rows={3}
                  />
                </div>
                <div>
                  <label className="input-label">Bed Type</label>
                  <input name="bedType" value={formData.bedType} onChange={handleInputChange} placeholder="King Bed" className="input" />
                </div>
                <div>
                  <label className="input-label">View Type</label>
                  <input name="viewType" value={formData.viewType} onChange={handleInputChange} placeholder="Sea View" className="input" />
                </div>
                <div>
                  <label className="input-label">Room Size (sq ft)</label>
                  <input type="number" min="0" name="roomSizeSqFt" value={formData.roomSizeSqFt} onChange={handleInputChange} placeholder="420" className="input" />
                </div>
                <div>
                  <label className="input-label">Total Rooms in This Category</label>
                  <input
                    required
                    type="number"
                    name="totalRooms"
                    min="1"
                    max={remainingRooms > 0 ? remainingRooms : 1}
                    value={formData.totalRooms}
                    onChange={handleInputChange}
                    className="input"
                    style={isOverLimit ? { borderColor: '#DC2626', boxShadow: '0 0 0 3px rgba(220,38,38,0.12)' } : {}}
                  />
                  <p className="text-xs mt-1.5 font-medium" style={{
                    color: isOverLimit ? '#DC2626' : remainingRooms <= 5 ? '#F59E0B' : 'var(--color-text-muted)'
                  }}>
                    {isOverLimit
                      ? `⚠ Exceeds limit by ${enteredRooms - remainingRooms} room${enteredRooms - remainingRooms > 1 ? 's' : ''} — max allowed: ${remainingRooms}`
                      : `${remainingRooms} room${remainingRooms === 1 ? '' : 's'} available to allocate (hotel total: ${hotelCapacity})`
                    }
                  </p>
                </div>
                
                <div className="md:col-span-2">
                  <label className="input-label mb-3">Room Category Photos</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {formData.images.map((img, idx) => (
                      <div key={idx} className="relative group aspect-square rounded-2xl overflow-hidden border shadow-sm" style={{ borderColor: 'var(--color-border)' }}>
                        <img src={img.imageUrl} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <button 
                            type="button"
                            onClick={() => removeImage(img.publicId)}
                            className="p-2.5 rounded-full bg-white text-red-500 hover:bg-red-500 hover:text-white transition shadow-sm cursor-pointer border-none"
                            title="Remove Photo"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                    <label className="aspect-square rounded-2xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors" style={{ borderColor: 'var(--color-border)' }}>
                      <span className="text-3xl text-gray-300 font-light mb-1">+</span>
                      <span className="text-xs font-semibold text-gray-400">Add Photo</span>
                      <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="hidden" />
                    </label>
                  </div>
                  {uploadingImage && <div className="text-xs mt-3 font-semibold animate-pulse" style={{ color: 'var(--color-gold)' }}>Uploading images to secure cloud...</div>}
                </div>
              </div>

              <div>
                <label className="input-label">Amenities (comma separated)</label>
                <input name="amenities" value={formData.amenities} onChange={handleInputChange} placeholder="King Bed, Balcony, Minibar, Ocean View" className="input" />
              </div>

              <div className="flex justify-end gap-3 pt-6 border-t mt-8" style={{ borderColor: 'var(--color-border-subtle)' }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-ghost">Cancel</button>
                <button type="submit" disabled={uploadingImage} className="btn btn-primary px-8">
                  {isEditing ? 'Save Changes' : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmationDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Delete Room Category"
        description="Are you sure you want to delete this room category? This action cannot be undone."
        confirmText="Delete Category"
        cancelText="Cancel"
        onConfirm={confirmDelete}
        loading={deleteDialogData.loading}
      />
    </div>
  )
}

export default ManageRooms
