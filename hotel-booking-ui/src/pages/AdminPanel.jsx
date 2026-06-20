import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { Navigate } from 'react-router-dom'
import { useAdminPendingRequests, useAdminAllUsers, useHotelOwnership } from '../hooks/queries/useAdminQueries'
import { useAdminActionMutation } from '../hooks/mutations/useAdminMutations'
import { Shield, Users, CheckCircle2, XCircle, Clock, Mail, Building2, AlertCircle, ChevronDown, ChevronRight, Star, MapPin, IndianRupee } from 'lucide-react'

function AdminPanel() {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('pending')
  const [roleFilter, setRoleFilter] = useState('all')
  const [expandedAdmin, setExpandedAdmin] = useState(null)

  if (!user || user.role !== 'super_admin') return <Navigate to="/" replace />

  const { data: pendingUsers = [], isLoading: loadingPending } = useAdminPendingRequests(activeTab === 'pending')
  const { data: allUsers = [], isLoading: loadingAll } = useAdminAllUsers(activeTab === 'all')
  const { data: ownership = [], isLoading: loadingOwnership } = useHotelOwnership(activeTab === 'ownership')
  const { mutateAsync: handleAdminAction } = useAdminActionMutation()

  const handleAction = async (id, action) => {
    try { await handleAdminAction({ id, action }) } catch {}
  }

  const loading = 
    (activeTab === 'pending' && loadingPending) || 
    (activeTab === 'all' && loadingAll) ||
    (activeTab === 'ownership' && loadingOwnership)

  const filteredUsers = allUsers.filter(u => {
    if (roleFilter === 'all') return true
    return u.role === roleFilter
  })

  const statusBadge = (status) => {
    const map = {
      approved: 'badge-approved',
      pending:  'badge-pending',
      rejected: 'badge-cancelled'
    }
    return <span className={`badge ${map[status] || 'badge-primary'}`}>{status}</span>
  }

  const roleBadge = (role) => {
    const map = {
      super_admin: 'badge-gold',
      hotel_admin: 'badge-primary',
      user:        'badge-confirmed'
    }
    const label = role.replace('_', ' ')
    return <span className={`badge ${map[role] || 'badge-primary'}`}>{label}</span>
  }

  return (
    <div className="container-lg pt-6 pb-16 page-enter">

      {/* Page Header */}
      <div className="flex items-start justify-between mb-10 gap-4 flex-wrap">
        <div>
          <span className="section-label">Super Admin</span>
          <h1 className="text-page-title" style={{ color: 'var(--color-text-primary)' }}>Admin Panel</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--color-text-muted)' }}>
            Manage users and hotel admin approval requests
          </p>
        </div>
        <div
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl"
          style={{ background: 'var(--color-gold-muted)', border: '1px solid #e8d8a0' }}
        >
          <Shield size={16} style={{ color: 'var(--color-gold)' }} />
          <span className="text-sm font-semibold" style={{ color: '#92710E' }}>Super Admin Access</span>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Users', value: allUsers.length, icon: Users, color: '#EEF2FF', iconColor: 'var(--color-primary)' },
          { label: 'Pending Requests', value: pendingUsers.length, icon: Clock, color: '#FEF9C3', iconColor: '#A16207' },
          { label: 'Hotel Admins', value: allUsers.filter(u => u.role === 'hotel_admin').length, icon: Building2, color: 'var(--color-gold-muted)', iconColor: 'var(--color-gold)' },
          { label: 'Active Members', value: allUsers.filter(u => u.status === 'approved').length, icon: CheckCircle2, color: '#DCFCE7', iconColor: '#15803D' },
        ].map(({ label, value, icon: Icon, color, iconColor }) => (
          <div
            key={label}
            className="card-elevated p-4 flex items-center gap-3"
            style={{ borderRadius: 'var(--radius-lg)' }}
          >
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
              style={{ background: color }}
              aria-hidden="true"
            >
              <Icon size={18} style={{ color: iconColor }} />
            </div>
            <div>
              <p className="text-xl font-bold leading-tight" style={{ color: 'var(--color-text-primary)', fontFamily: "'Montserrat', sans-serif" }}>
                {loading ? '—' : value}
              </p>
              <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div
        className="flex gap-1 p-1 rounded-xl mb-6 w-fit"
        style={{ background: 'var(--color-bg-alt)', border: '1px solid var(--color-border)' }}
        role="tablist"
      >
        {[
          { id: 'pending',   label: 'Pending Requests', count: pendingUsers.length },
          { id: 'all',       label: 'All Users',         count: allUsers.length },
          { id: 'ownership', label: 'Hotel Ownership',   count: ownership.length },
        ].map(tab => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer border-none"
            style={
              activeTab === tab.id
                ? { background: 'var(--color-surface)', color: 'var(--color-primary)', boxShadow: 'var(--shadow-sm)' }
                : { background: 'transparent', color: 'var(--color-text-muted)' }
            }
          >
            {tab.label}
            {tab.count > 0 && (
              <span
                className="text-xs font-bold px-1.5 py-0.5 rounded-full"
                style={
                  activeTab === tab.id
                    ? { background: '#EEF2FF', color: 'var(--color-primary)' }
                    : { background: 'var(--color-border)', color: 'var(--color-text-muted)' }
                }
              >
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex flex-col gap-3">
          {[1, 2, 3].map(n => (
            <div key={n} className="card p-5 flex items-center gap-4" style={{ borderRadius: 'var(--radius-lg)' }}>
              <div className="skeleton w-10 h-10 rounded-full" />
              <div className="flex-1 space-y-2">
                <div className="skeleton h-4 w-1/4 rounded" />
                <div className="skeleton h-3 w-1/3 rounded" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pending Requests Tab */}
      {!loading && activeTab === 'pending' && (
        <>
          {pendingUsers.length === 0 ? (
            <div
              className="text-center py-16 rounded-2xl"
              style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}
            >
              <CheckCircle2 size={32} style={{ color: '#15803D', margin: '0 auto 12px' }} />
              <h3 className="font-semibold mb-1" style={{ color: 'var(--color-text-primary)' }}>All caught up!</h3>
              <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>No pending hotel admin requests.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {pendingUsers.map(u => (
                <div
                  key={u.id}
                  className="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  style={{ borderRadius: 'var(--radius-lg)' }}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold text-sm shrink-0"
                      style={{ background: 'var(--color-primary)' }}
                      aria-hidden="true"
                    >
                      {u.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-sm" style={{ color: 'var(--color-text-primary)' }}>{u.name}</h3>
                        <span className="badge badge-pending text-[10px]">Awaiting Approval</span>
                      </div>
                      <p className="text-xs mt-0.5 flex items-center gap-1" style={{ color: 'var(--color-text-muted)' }}>
                        <Mail size={11} /> {u.email}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={() => handleAction(u.id, 'approve')}
                      className="btn btn-sm flex items-center gap-1.5"
                      style={{ background: '#DCFCE7', color: '#15803D', borderRadius: 'var(--radius-md)' }}
                      onMouseEnter={e => e.currentTarget.style.background = '#BBF7D0'}
                      onMouseLeave={e => e.currentTarget.style.background = '#DCFCE7'}
                    >
                      <CheckCircle2 size={13} /> Approve
                    </button>
                    <button
                      onClick={() => handleAction(u.id, 'reject')}
                      className="btn btn-sm flex items-center gap-1.5"
                      style={{ background: '#FEF2F2', color: '#DC2626', borderRadius: 'var(--radius-md)' }}
                      onMouseEnter={e => e.currentTarget.style.background = '#FEE2E2'}
                      onMouseLeave={e => e.currentTarget.style.background = '#FEF2F2'}
                    >
                      <XCircle size={13} /> Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* All Users Tab */}
      {!loading && activeTab === 'all' && (
        <div className="space-y-4">
          {/* Role Filter Pills */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold mr-1" style={{ color: 'var(--color-text-secondary)' }}>
              Filter by Role:
            </span>
            {[
              { id: 'all', label: 'All Roles', count: allUsers.length },
              { id: 'super_admin', label: 'Super Admin', count: allUsers.filter(u => u.role === 'super_admin').length },
              { id: 'hotel_admin', label: 'Hotel Admin', count: allUsers.filter(u => u.role === 'hotel_admin').length },
              { id: 'user', label: 'Customer', count: allUsers.filter(u => u.role === 'user').length },
            ].map(r => (
              <button
                key={r.id}
                onClick={() => setRoleFilter(r.id)}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer border-none"
                style={
                  roleFilter === r.id
                    ? { background: 'var(--color-primary)', color: 'white', boxShadow: 'var(--shadow-sm)' }
                    : { background: 'var(--color-bg-alt)', color: 'var(--color-text-secondary)', border: '1px solid var(--color-border)' }
                }
              >
                {r.label}
                <span
                  className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                  style={
                    roleFilter === r.id
                      ? { background: 'rgba(255,255,255,0.2)', color: 'white' }
                      : { background: 'var(--color-border)', color: 'var(--color-text-muted)' }
                  }
                >
                  {r.count}
                </span>
              </button>
            ))}
          </div>

          <div
            className="rounded-xl overflow-hidden"
            style={{ border: '1px solid var(--color-border)', background: 'var(--color-surface)' }}
          >
            <table className="data-table" role="grid">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="text-center py-10" style={{ color: 'var(--color-text-muted)' }}>
                      No users found.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map(u => (
                    <tr key={u.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <div
                            className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                            style={{ background: 'var(--color-primary)' }}
                            aria-hidden="true"
                          >
                            {u.name.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-medium text-sm" style={{ color: 'var(--color-text-primary)' }}>{u.name}</span>
                        </div>
                      </td>
                      <td>
                        <span className="flex items-center gap-1.5 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                          <Mail size={12} style={{ color: 'var(--color-text-muted)' }} />
                          {u.email}
                        </span>
                      </td>
                      <td>{roleBadge(u.role)}</td>
                      <td>{statusBadge(u.status)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Hotel Ownership Tab */}
      {!loading && activeTab === 'ownership' && (
        <div className="space-y-4">
          <div
            className="rounded-xl overflow-hidden"
            style={{ border: '1px solid var(--color-border)', background: 'var(--color-surface)' }}
          >
            <table className="data-table" role="grid">
              <thead>
                <tr>
                  <th style={{ width: '45px' }}></th>
                  <th>Hotel Admin</th>
                  <th>Email</th>
                  <th>Registered Hotels</th>
                </tr>
              </thead>
              <tbody>
                {ownership.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="text-center py-10" style={{ color: 'var(--color-text-muted)' }}>
                      No hotel administrators found.
                    </td>
                  </tr>
                ) : (
                  ownership.map(admin => {
                    const isExpanded = expandedAdmin === admin.adminId
                    return (
                      <React.Fragment key={admin.adminId}>
                        <tr 
                          onClick={() => setExpandedAdmin(isExpanded ? null : admin.adminId)}
                          className="cursor-pointer hover:bg-neutral-50/50 transition-colors"
                        >
                          <td className="text-center" style={{ verticalAlign: 'middle' }}>
                            {isExpanded ? (
                              <ChevronDown size={14} style={{ color: 'var(--color-text-muted)' }} />
                            ) : (
                              <ChevronRight size={14} style={{ color: 'var(--color-text-muted)' }} />
                            )}
                          </td>
                          <td style={{ verticalAlign: 'middle' }}>
                            <div className="flex items-center gap-3">
                              <div
                                className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                                style={{ background: 'var(--color-primary)' }}
                              >
                                {admin.adminName.charAt(0).toUpperCase()}
                              </div>
                              <span className="font-semibold text-sm" style={{ color: 'var(--color-text-primary)' }}>
                                {admin.adminName}
                              </span>
                            </div>
                          </td>
                          <td style={{ verticalAlign: 'middle' }}>
                            <span className="flex items-center gap-1.5 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                              <Mail size={12} style={{ color: 'var(--color-text-muted)' }} />
                              {admin.adminEmail}
                            </span>
                          </td>
                          <td style={{ verticalAlign: 'middle' }}>
                            <span className="badge badge-primary text-xs" style={{ minWidth: '80px', textAlign: 'center' }}>
                              {admin.hotelCount} {admin.hotelCount === 1 ? 'Hotel' : 'Hotels'}
                            </span>
                          </td>
                        </tr>
                        {isExpanded && (
                          <tr>
                            <td colSpan={4} className="p-0 border-t-0">
                              <div className="px-8 py-6" style={{ background: '#FAF9F6' }}>
                                <h4 className="font-bold text-xs uppercase tracking-wider mb-4" style={{ color: 'var(--color-text-muted)' }}>
                                  Managed Properties ({admin.hotelCount})
                                </h4>
                                {admin.hotels.length === 0 ? (
                                  <div className="flex items-center gap-2 p-4 rounded-xl border bg-white" style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}>
                                    <AlertCircle size={15} />
                                    <span className="text-xs">This administrator has not registered any hotels yet.</span>
                                  </div>
                                ) : (
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {admin.hotels.map(hotel => (
                                      <div 
                                        key={hotel.id}
                                        className="p-5 rounded-2xl border flex flex-col justify-between gap-3 bg-white"
                                        style={{ borderColor: 'var(--color-border)', boxShadow: 'var(--shadow-sm)' }}
                                      >
                                        <div>
                                          <div className="flex items-start justify-between gap-2">
                                            <h5 className="font-bold text-sm" style={{ color: 'var(--color-text-primary)' }}>
                                              {hotel.name}
                                            </h5>
                                            <div className="flex items-center gap-1 text-xs shrink-0" style={{ color: 'var(--color-gold)' }}>
                                              <Star size={12} fill="var(--color-gold)" stroke="var(--color-gold)" />
                                              <span className="font-semibold text-neutral-800">{hotel.rating.toFixed(1)}</span>
                                            </div>
                                          </div>
                                          <p className="text-xs mt-1 flex items-center gap-1" style={{ color: 'var(--color-text-secondary)' }}>
                                            <MapPin size={11} style={{ color: 'var(--color-text-muted)' }} /> {hotel.location}
                                          </p>
                                        </div>
                                        
                                        <div className="flex items-center justify-between border-t pt-3 mt-1" style={{ borderColor: 'var(--color-border-subtle)' }}>
                                          <div className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                                            Rooms: <span className="font-semibold text-neutral-800">{hotel.availableRooms}</span>
                                          </div>
                                          <div className="text-xs font-semibold flex items-center" style={{ color: 'var(--color-primary)' }}>
                                            <IndianRupee size={11} />
                                            <span className="ml-0.5">{hotel.pricePerNight.toLocaleString()}</span>
                                            <span className="text-[10px] text-neutral-400 font-normal ml-0.5">/ night</span>
                                          </div>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminPanel
