import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'

function AdminPanel() {
  const { user, token } = useAuth()
  const navigate = useNavigate()
  const [pendingUsers, setPendingUsers] = useState([])
  const [allUsers, setAllUsers] = useState([])
  const [activeTab, setActiveTab] = useState('pending')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user || user.role !== 'super_admin') {
      navigate('/')
      return
    }
    fetchData()
  }, [user])

  const fetchData = async () => {
    setLoading(true)
    try {
      const [pendingRes, usersRes] = await Promise.all([
        fetch(`${import.meta.env.VITE_API_URL}/api/admin/requests`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch(`${import.meta.env.VITE_API_URL}/api/admin/users`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ])
      if (pendingRes.ok) setPendingUsers(await pendingRes.json())
      if (usersRes.ok) setAllUsers(await usersRes.json())
    } catch {
      // silently fail
    } finally {
      setLoading(false)
    }
  }

  const handleAction = async (id, action) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/admin/${action}/${id}`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) fetchData()
    } catch {
      // silently fail
    }
  }

  const statusBadge = (status) => {
    const colors = {
      approved: 'bg-green-100 text-green-700',
      pending: 'bg-yellow-100 text-yellow-700',
      rejected: 'bg-red-100 text-red-600',
    }
    return (
      <span className={`text-xs font-semibold px-3 py-1 rounded-full ${colors[status] || 'bg-gray-100 text-gray-600'}`}>
        {status}
      </span>
    )
  }

  if (loading) {
    return <div className="text-center py-20 text-gray-500">Loading...</div>
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Admin Panel</h1>
      <p className="text-gray-500 text-sm mb-8">Manage users and hotel admin requests</p>

      {/* Tabs */}
      <div className="flex gap-4 mb-6 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('pending')}
          className={`pb-3 text-sm font-medium border-b-2 cursor-pointer bg-transparent ${
            activeTab === 'pending' ? 'border-teal-600 text-teal-600' : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Pending Requests ({pendingUsers.length})
        </button>
        <button
          onClick={() => setActiveTab('all')}
          className={`pb-3 text-sm font-medium border-b-2 cursor-pointer bg-transparent ${
            activeTab === 'all' ? 'border-teal-600 text-teal-600' : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          All Users ({allUsers.length})
        </button>
      </div>

      {/* Pending Requests */}
      {activeTab === 'pending' && (
        <div className="flex flex-col gap-3">
          {pendingUsers.length === 0 && (
            <p className="text-gray-500 text-sm">No pending requests.</p>
          )}
          {pendingUsers.map((u) => (
            <div key={u.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="font-bold text-gray-900">{u.name}</h3>
                <p className="text-sm text-gray-500">{u.email}</p>
                <p className="text-xs text-gray-400 mt-1">Role: {u.role.replace('_', ' ')}</p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => handleAction(u.id, 'approve')}
                  className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg cursor-pointer border-none transition-colors"
                >
                  Approve
                </button>
                <button
                  onClick={() => handleAction(u.id, 'reject')}
                  className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white text-sm font-medium rounded-lg cursor-pointer border-none transition-colors"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* All Users */}
      {activeTab === 'all' && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-sm text-gray-600">
              <tr>
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">Email</th>
                <th className="px-5 py-3 font-medium">Role</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {allUsers.map((u) => (
                <tr key={u.id} className="border-t border-gray-50">
                  <td className="px-5 py-3 text-gray-900 font-medium">{u.name}</td>
                  <td className="px-5 py-3 text-gray-500">{u.email}</td>
                  <td className="px-5 py-3 text-gray-500">{u.role.replace('_', ' ')}</td>
                  <td className="px-5 py-3">{statusBadge(u.status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default AdminPanel
