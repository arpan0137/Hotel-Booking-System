import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Trash2 } from 'lucide-react'
import { ConfirmationDialog } from '../components/ConfirmationDialog'

function HotelAdminDashboard() {
  const { user, token } = useAuth()
  const navigate = useNavigate()
  
  const [hotels, setHotels] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deleteDialogData, setDeleteDialogData] = useState({ id: null, loading: false })
  
  const [formData, setFormData] = useState({
    id: null,
    name: '',
    location: '',
    pricePerNight: '',
    availableRooms: '',
    description: '',
    amenities: '',
    starCategory: 3,
    cancellationType: 'Free24H',
    customFreeCancellationDays: 1,
    customPartialRefundPercentage: 50,
    customPolicyDescription: '',
    images: [] // Array of { imageUrl, publicId, isPrimary }
  })

  useEffect(() => {
    fetchHotels()
  }, [])

  const fetchHotels = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/hotels/my`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) setHotels(await res.json())
    } catch {
      // Handle error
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
            publicId: data.publicId,
            isPrimary: formData.images.length === 0 && uploadedImages.length === 0 // Set first as primary
          })
        }
      }
      
      setFormData(prev => ({ 
        ...prev, 
        images: [...prev.images, ...uploadedImages] 
      }))
      toast.success(`${uploadedImages.length} image(s) uploaded successfully.`)
    } catch {
      toast.error('Image upload failed.')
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

  const setPrimaryImage = (publicId) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.map(img => ({
        ...img,
        isPrimary: img.publicId === publicId
      }))
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    const payload = {
      name: formData.name,
      location: formData.location,
      pricePerNight: Number(formData.pricePerNight),
      availableRooms: Number(formData.availableRooms),
      description: formData.description,
      amenities: formData.amenities,
      starCategory: Number(formData.starCategory),
      cancellationType: formData.cancellationType,
      customFreeCancellationDays: Number(formData.customFreeCancellationDays),
      customPartialRefundPercentage: Number(formData.customPartialRefundPercentage),
      customPolicyDescription: formData.customPolicyDescription,
      images: formData.images.map(img => ({
        imageUrl: img.imageUrl,
        publicId: img.publicId,
        isPrimary: img.isPrimary
      }))
    }

    const url = isEditing 
      ? `${import.meta.env.VITE_API_URL}/api/hotels/${formData.id}`
      : `${import.meta.env.VITE_API_URL}/api/hotels`
      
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
        fetchHotels()
        resetForm()
        toast.success(isEditing ? 'Hotel updated successfully!' : 'Hotel created successfully!')
      } else {
        const data = await res.json().catch(() => ({}))
        toast.error(data.message || 'Failed to save hotel.')
      }
    } catch {
      toast.error('Could not connect to server.')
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
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/hotels/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      if (res.ok) {
        toast.success('Hotel deleted successfully')
        fetchHotels()
        setDeleteDialogOpen(false)
      } else {
        toast.error('Failed to delete hotel')
      }
    } catch {
      toast.error('Error deleting hotel')
    } finally {
      setDeleteDialogData(prev => ({ ...prev, loading: false }))
    }
  }

  const openEditModal = (hotel) => {
    setFormData({
      id: hotel.id,
      name: hotel.name,
      location: hotel.location,
      pricePerNight: hotel.pricePerNight,
      availableRooms: hotel.availableRooms,
      description: hotel.description || '',
      amenities: hotel.amenities ? hotel.amenities.join(', ') : '',
      starCategory: hotel.starCategory || 3,
      cancellationType: hotel.cancellationType || 'Free24H',
      customFreeCancellationDays: hotel.customFreeCancellationDays || 1,
      customPartialRefundPercentage: hotel.customPartialRefundPercentage || 50,
      customPolicyDescription: hotel.customPolicyDescription || '',
      images: hotel.images || []
    })
    setIsEditing(true)
    setShowModal(true)
  }

  const resetForm = () => {
    setFormData({
      id: null,
      name: '',
      location: '',
      pricePerNight: '',
      availableRooms: '',
      description: '',
      amenities: '',
      starCategory: 3,
      cancellationType: 'Free24H',
      customFreeCancellationDays: 1,
      customPartialRefundPercentage: 50,
      customPolicyDescription: '',
      images: []
    })
    setIsEditing(false)
  }

  if (loading) return <div className="text-center py-20 text-gray-500">Loading...</div>

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Hotel Management</h1>
          <p className="text-gray-500 text-sm">Manage your properties</p>
        </div>
        <button 
          onClick={() => { resetForm(); setShowModal(true) }}
          className="bg-teal-600 hover:bg-teal-700 text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors border-none cursor-pointer"
        >
          + Add New Hotel
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-sm text-gray-600">
            <tr>
              <th className="px-5 py-4 font-medium">Hotel</th>
              <th className="px-5 py-4 font-medium">Location</th>
              <th className="px-5 py-4 font-medium">Price/Night</th>
              <th className="px-5 py-4 font-medium">Rooms</th>
              <th className="px-5 py-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {hotels.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-5 py-8 text-center text-gray-500">
                  You haven't added any hotels yet.
                </td>
              </tr>
            ) : (
              hotels.map(h => (
                <tr key={h.id} className="border-t border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <img 
                        src={h.imageUrl || `https://picsum.photos/seed/${h.id}/100/100`} 
                        alt={h.name} 
                        className="w-12 h-12 rounded-lg object-cover"
                      />
                      <div>
                        <div className="font-semibold text-gray-900">{h.name}</div>
                        <div className="text-xs text-gray-500">{'⭐'.repeat(h.starCategory)}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-gray-600">{h.location}</td>
                  <td className="px-5 py-4 font-medium text-teal-600">₹{h.pricePerNight}</td>
                  <td className="px-5 py-4 text-gray-600">{h.availableRooms}</td>
                  <td className="px-5 py-4 text-right space-x-3">
                    <button 
                      onClick={() => navigate(`/hotel-admin/rooms/${h.id}`)}
                      className="text-indigo-600 hover:text-indigo-800 font-medium bg-transparent border-none cursor-pointer"
                    >
                      Rooms
                    </button>
                    <button 
                      onClick={() => openEditModal(h)}
                      className="text-teal-600 hover:text-teal-800 font-medium bg-transparent border-none cursor-pointer"
                    >
                      Edit
                    </button>
                    <button 
                      onClick={() => handleDeleteClick(h.id)}
                      className="bg-red-50 hover:bg-red-100 text-red-600 px-4 py-2 rounded-lg text-sm font-semibold transition border border-red-100 cursor-pointer"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <h2 className="text-xl font-bold mb-6">{isEditing ? 'Edit Hotel' : 'Add New Hotel'}</h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Hotel Name</label>
                  <input required name="name" value={formData.name} onChange={handleInputChange} className="w-full px-4 py-2 border rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                  <input required name="location" value={formData.location} onChange={handleInputChange} className="w-full px-4 py-2 border rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Price Per Night (₹)</label>
                  <input required type="number" name="pricePerNight" value={formData.pricePerNight} onChange={handleInputChange} className="w-full px-4 py-2 border rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Available Rooms</label>
                  <input required type="number" name="availableRooms" value={formData.availableRooms} onChange={handleInputChange} className="w-full px-4 py-2 border rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Star Category</label>
                  <select name="starCategory" value={formData.starCategory} onChange={handleInputChange} className="w-full px-4 py-2 border rounded-lg bg-white">
                    {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n} Stars</option>)}
                  </select>
                </div>

                <div className="md:col-span-2 border-t pt-4 mt-2">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Cancellation Policy</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Policy Type</label>
                      <select name="cancellationType" value={formData.cancellationType} onChange={handleInputChange} className="w-full px-4 py-2 border rounded-lg bg-white">
                        <option value="None">None (No Policy)</option>
                        <option value="Free24H">Free Cancellation till 24 hours before</option>
                        <option value="Partial50">50% Refund anytime</option>
                        <option value="NonRefundable">Non-refundable</option>
                        <option value="Custom">Custom Policy</option>
                      </select>
                    </div>

                    {formData.cancellationType === 'Custom' && (
                      <>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Free Cancellation Days (Before Check-in)</label>
                          <input type="number" name="customFreeCancellationDays" value={formData.customFreeCancellationDays} onChange={handleInputChange} className="w-full px-4 py-2 border rounded-lg" min="0" />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Partial Refund Percentage (%)</label>
                          <input type="number" name="customPartialRefundPercentage" value={formData.customPartialRefundPercentage} onChange={handleInputChange} className="w-full px-4 py-2 border rounded-lg" min="0" max="100" />
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700 mb-1">Custom Policy Description</label>
                          <input type="text" name="customPolicyDescription" value={formData.customPolicyDescription} onChange={handleInputChange} placeholder="e.g. 100% refund before 48h, 20% afterwards" className="w-full px-4 py-2 border rounded-lg" />
                        </div>
                      </>
                    )}
                  </div>
                </div>

                <div className="md:col-span-2 border-t pt-4 mt-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Hotel Images</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
                    {formData.images.map((img, idx) => (
                      <div key={idx} className="relative group aspect-square rounded-xl overflow-hidden border border-gray-200">
                        <img src={img.imageUrl} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                          <button 
                            type="button"
                            onClick={() => setPrimaryImage(img.publicId)}
                            className={`p-1.5 rounded-full ${img.isPrimary ? 'bg-yellow-400 text-white' : 'bg-white text-gray-700 hover:bg-yellow-400 hover:text-white'} transition-colors`}
                            title="Set as Main Image"
                          >
                            ⭐
                          </button>
                          <button 
                            type="button"
                            onClick={() => removeImage(img.publicId)}
                            className="p-1.5 rounded-full bg-white text-red-500 hover:bg-red-500 hover:text-white transition-colors"
                            title="Remove Image"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                        {img.isPrimary && (
                          <div className="absolute top-2 left-2 bg-yellow-400 text-white text-[10px] px-2 py-0.5 rounded-full font-bold uppercase">Main</div>
                        )}
                      </div>
                    ))}
                    <label className="aspect-square rounded-xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors">
                      <span className="text-2xl text-gray-400">+</span>
                      <span className="text-xs text-gray-500">Add Photo</span>
                      <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="hidden" />
                    </label>
                  </div>
                  {uploadingImage && <div className="text-xs text-teal-600 animate-pulse">Uploading photos...</div>}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Amenities (comma separated)</label>
                <input name="amenities" value={formData.amenities} onChange={handleInputChange} placeholder="WiFi, Pool, Gym" className="w-full px-4 py-2 border rounded-lg" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea required name="description" value={formData.description} onChange={handleInputChange} rows="3" className="w-full px-4 py-2 border rounded-lg resize-none" />
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setShowModal(false)} className="px-5 py-2.5 text-gray-600 font-medium hover:bg-gray-100 rounded-lg cursor-pointer border-none bg-transparent">Cancel</button>
                <button type="submit" disabled={uploadingImage} className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-medium rounded-lg cursor-pointer border-none disabled:opacity-50">
                  {isEditing ? 'Save Changes' : 'Create Hotel'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      
      <ConfirmationDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Delete Hotel"
        description="Are you sure you want to delete this hotel? This action cannot be undone."
        confirmText="Delete Hotel"
        cancelText="Cancel"
        onConfirm={confirmDelete}
        loading={deleteDialogData.loading}
      />
    </div>
  )
}

export default HotelAdminDashboard
