import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Bed, Users, Trash2, ArrowLeft } from 'lucide-react'
import { toast } from 'sonner'
import { ConfirmationDialog } from '../components/ConfirmationDialog'
function ManageRooms() {
  const { hotelId } = useParams()
  const navigate = useNavigate()
  const { token } = useAuth()
  
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [hotelDetails, setHotelDetails] = useState(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deleteDialogData, setDeleteDialogData] = useState({ id: null, loading: false })
  
  const [formData, setFormData] = useState({
    id: null,
    name: '',
    pricePerNight: '',
    capacity: 2,
    amenities: '',
    totalRooms: 1,
    images: []
  })

  useEffect(() => {
    fetchHotelDetails()
    fetchCategories()
  }, [hotelId])

  const fetchHotelDetails = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/hotels/${hotelId}`)
      if (res.ok) setHotelDetails(await res.json())
    } catch {
      console.error("Failed to fetch hotel details")
    }
  }

  const fetchCategories = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/RoomCategories/Hotel/${hotelId}`)
      if (res.ok) {
        const data = await res.json()
        setCategories(data.data)
      }
    } catch {
      console.error("Failed to fetch room categories")
    } finally {
      setLoading(false)
    }
  }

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
        const formDataUpload = new FormData()
        formDataUpload.append('file', file)

        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/hotels/upload-image`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: formDataUpload
        })
        
        if (res.ok) {
          const data = await res.json()
          uploadedImages.push({
            imageUrl: data.imageUrl,
            publicId: data.publicId
          })
        }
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
    
    const payload = {
      name: formData.name,
      pricePerNight: Number(formData.pricePerNight),
      capacity: Number(formData.capacity),
      amenities: formData.amenities,
      totalRooms: Number(formData.totalRooms),
      images: formData.images.map(img => ({
        imageUrl: img.imageUrl,
        publicId: img.publicId
      }))
    }

    const url = isEditing 
      ? `${import.meta.env.VITE_API_URL}/api/RoomCategories/${formData.id}`
      : `${import.meta.env.VITE_API_URL}/api/RoomCategories/Hotel/${hotelId}`
      
    const method = isEditing ? 'PUT' : 'POST'

    try {
      const res = await fetch(url, {
        method,
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify(payload)
      })

      if (res.ok) {
        setShowModal(false)
        fetchCategories()
        resetForm()
      }
    } catch {
      console.error("Submit failed")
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
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/RoomCategories/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) {
        toast.success('Room category deleted successfully')
        fetchCategories()
        setDeleteDialogOpen(false)
      } else {
        toast.error('Failed to delete room category')
      }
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
      pricePerNight: '',
      capacity: 2,
      amenities: '',
      totalRooms: 1,
      images: []
    })
    setIsEditing(false)
  }

  if (loading) return <div className="text-center py-20 text-gray-500">Loading Rooms...</div>

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <button 
        onClick={() => navigate('/hotel-admin')}
        className="mb-6 flex items-center text-indigo-600 hover:text-indigo-800 transition font-medium bg-transparent border-none cursor-pointer"
      >
        <span className="mr-2"><ArrowLeft size={16} className="inline-block" /></span> Back to Dashboard
      </button>

      <div className="flex justify-between items-end mb-8 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 mb-2">Room Management</h1>
          <p className="text-slate-500">
            {hotelDetails ? `Manage room categories for ${hotelDetails.name}` : 'Manage your room inventory'}
          </p>
        </div>
        <button 
          onClick={() => { resetForm(); setShowModal(true) }}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl shadow-md shadow-indigo-200 transition-all text-sm font-semibold border-none cursor-pointer active:scale-95"
        >
          + Add Room Category
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.length === 0 ? (
          <div className="col-span-full bg-slate-50 rounded-2xl p-12 border-2 border-dashed border-slate-200 text-center">
            <div className="flex justify-center mb-4"><Bed size={48} className="text-slate-300" /></div>
            <h3 className="text-lg font-semibold text-slate-800 mb-2">No Room Categories</h3>
            <p className="text-slate-500">Create your first room category to start accepting bookings.</p>
          </div>
        ) : (
          categories.map(c => (
            <div key={c.id} className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow border border-gray-100 overflow-hidden group">
              <div className="relative h-48 bg-slate-100">
                {c.images && c.images.length > 0 ? (
                  <img src={c.images[0].imageUrl} alt={c.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400">No Image</div>
                )}
                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-slate-800 shadow-sm">
                  {c.totalRooms} Rooms Total
                </div>
              </div>
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-slate-800 mb-1">{c.name}</h3>
                    <div className="flex items-center text-slate-500 text-sm gap-4">
                      <span className="flex items-center gap-1"><Users size={16} /> Up to {c.capacity} Guests</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-black text-indigo-600">₹{c.pricePerNight}</div>
                    <div className="text-xs text-slate-400">per night</div>
                  </div>
                </div>
                
                {c.amenities && c.amenities.length > 0 && (
                  <div className="mb-6 flex flex-wrap gap-2">
                    {c.amenities.slice(0, 3).map((a, i) => (
                      <span key={i} className="bg-slate-100 text-slate-600 text-xs px-2.5 py-1 rounded-md font-medium">
                        {a}
                      </span>
                    ))}
                    {c.amenities.length > 3 && (
                      <span className="text-xs text-slate-400 py-1">+{c.amenities.length - 3} more</span>
                    )}
                  </div>
                )}

                <div className="flex gap-3 pt-4 border-t border-slate-100">
                  <button 
                    onClick={() => openEditModal(c)}
                    className="flex-1 bg-slate-50 hover:bg-slate-100 text-slate-700 py-2 rounded-lg text-sm font-semibold transition border border-slate-200 cursor-pointer"
                  >
                    Edit Details
                  </button>
                  <button 
                    onClick={() => handleDeleteClick(c.id)}
                    className="flex-none bg-red-50 hover:bg-red-100 text-red-600 px-4 py-2 rounded-lg text-sm font-semibold transition border border-red-100 cursor-pointer"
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
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center sticky top-0 bg-white/80 backdrop-blur-md z-10">
              <h2 className="text-xl font-bold text-slate-800">{isEditing ? 'Edit Room Category' : 'Create Room Category'}</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 p-2 text-xl cursor-pointer bg-transparent border-none">×</button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Category Name</label>
                  <input required name="name" value={formData.name} onChange={handleInputChange} placeholder="e.g. Deluxe Ocean View" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Price Per Night (₹)</label>
                  <input required type="number" name="pricePerNight" value={formData.pricePerNight} onChange={handleInputChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Guest Capacity</label>
                  <input required type="number" name="capacity" min="1" value={formData.capacity} onChange={handleInputChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">Total Rooms Available</label>
                  <input required type="number" name="totalRooms" min="1" value={formData.totalRooms} onChange={handleInputChange} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition" />
                </div>
                
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-3">Room Images</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {formData.images.map((img, idx) => (
                      <div key={idx} className="relative group aspect-square rounded-xl overflow-hidden border border-slate-200 shadow-sm">
                        <img src={img.imageUrl} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <button 
                            type="button"
                            onClick={() => removeImage(img.publicId)}
                            className="p-2 rounded-full bg-white text-red-500 hover:bg-red-500 hover:text-white transition shadow-sm cursor-pointer border-none"
                            title="Remove Image"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                    <label className="aspect-square rounded-xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 hover:border-indigo-400 transition-colors">
                      <span className="text-3xl text-slate-300 mb-1">+</span>
                      <span className="text-xs font-medium text-slate-500">Upload Photo</span>
                      <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="hidden" />
                    </label>
                  </div>
                  {uploadingImage && <div className="text-xs text-indigo-600 mt-3 font-medium animate-pulse">Uploading photos to cloud...</div>}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Amenities (comma separated)</label>
                <input name="amenities" value={formData.amenities} onChange={handleInputChange} placeholder="King Bed, Balcony, Minibar, Safe" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition" />
              </div>

              <div className="flex justify-end gap-3 pt-6 border-t border-slate-100 mt-6">
                <button type="button" onClick={() => setShowModal(false)} className="px-6 py-2.5 text-slate-600 font-semibold hover:bg-slate-100 rounded-xl transition cursor-pointer border-none bg-transparent">Cancel</button>
                <button type="submit" disabled={uploadingImage} className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-md shadow-indigo-200 transition active:scale-95 cursor-pointer border-none disabled:opacity-50 disabled:active:scale-100">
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
