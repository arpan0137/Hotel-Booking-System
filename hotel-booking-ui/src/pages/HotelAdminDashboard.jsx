import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'

function HotelAdminDashboard() {
  const { user, token } = useAuth()
  const navigate = useNavigate()
  
  const [hotels, setHotels] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  
  const [formData, setFormData] = useState({
    id: null,
    name: '',
    location: '',
    pricePerNight: '',
    availableRooms: '',
    description: '',
    amenities: '',
    starCategory: 3,
    imageUrl: ''
  })

  useEffect(() => {
    fetchHotels()
  }, [])

  const fetchHotels = async () => {
    try {
      const res = await fetch('http://localhost:5136/api/hotels/my', {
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
    const file = e.target.files[0]
    if (!file) return

    setUploadingImage(true)
    const formData = new FormData()
    formData.append('file', file)

    try {
      const res = await fetch('http://localhost:5136/api/hotels/upload-image', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData
      })
      
      if (res.ok) {
        const data = await res.json()
        setFormData(prev => ({ ...prev, imageUrl: data.imageUrl }))
      }
    } catch {
      // Handle error
    } finally {
      setUploadingImage(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    const payload = {
      ...formData,
      pricePerNight: Number(formData.pricePerNight),
      availableRooms: Number(formData.availableRooms),
      starCategory: Number(formData.starCategory)
    }

    const url = isEditing 
      ? `http://localhost:5136/api/hotels/${formData.id}`
      : 'http://localhost:5136/api/hotels'
      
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
      }
    } catch {
      // Handle error
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this hotel?')) return

    try {
      const res = await fetch(`http://localhost:5136/api/hotels/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) fetchHotels()
    } catch {
      // Handle error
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
      imageUrl: hotel.imageUrl || ''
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
      imageUrl: ''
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
                      onClick={() => openEditModal(h)}
                      className="text-teal-600 hover:text-teal-800 font-medium bg-transparent border-none cursor-pointer"
                    >
                      Edit
                    </button>
                    <button 
                      onClick={() => handleDelete(h.id)}
                      className="text-red-500 hover:text-red-700 font-medium bg-transparent border-none cursor-pointer"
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
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Image Upload</label>
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="w-full text-sm" />
                  {uploadingImage && <span className="text-xs text-teal-600 mt-1 block">Uploading...</span>}
                  {formData.imageUrl && <img src={formData.imageUrl} alt="Preview" className="h-12 mt-2 rounded" />}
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
    </div>
  )
}

export default HotelAdminDashboard
