import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'sonner'
import { AuthProvider } from './context/AuthContext'
import QueryProvider from './providers/QueryProvider'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ScrollToTop from './components/ScrollToTop'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import RegisterHotelAdmin from './pages/RegisterHotelAdmin'
import Bookings from './pages/Bookings'
import HotelDetails from './pages/HotelDetails'
import AdminPanel from './pages/AdminPanel'
import AdminAnalytics from './pages/AdminAnalytics'
import HotelAdminDashboard from './pages/HotelAdminDashboard'
import ManageRooms from './pages/ManageRooms'
import Reports from './pages/Reports'
import CommissionManagement from './pages/CommissionManagement'
import AboutUs from './pages/AboutUs'
import CancellationPolicy from './pages/CancellationPolicy'
import CommissionPolicy from './pages/CommissionPolicy'
import './App.css'

function App() {
  return (
    <QueryProvider>
      <BrowserRouter>
        <ScrollToTop />
        <AuthProvider>
          <div className="app-wrapper">
            <Navbar />
            <main className="main-content">
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/register-hotel-admin" element={<RegisterHotelAdmin />} />
                <Route path="/hotels/:id" element={<HotelDetails />} />
                <Route path="/about" element={<AboutUs />} />
                <Route path="/cancellation-policy" element={<CancellationPolicy />} />
                <Route path="/commission-policy" element={<CommissionPolicy />} />

                {/* Customer Only */}
                <Route path="/bookings" element={
                  <ProtectedRoute allowedRoles={['user']}>
                    <Bookings />
                  </ProtectedRoute>
                } />

                {/* Hotel Admin Only */}
                <Route path="/hotel-admin" element={
                  <ProtectedRoute allowedRoles={['hotel_admin']}>
                    <HotelAdminDashboard />
                  </ProtectedRoute>
                } />
                <Route path="/hotel-admin/rooms/:hotelId" element={
                  <ProtectedRoute allowedRoles={['hotel_admin']}>
                    <ManageRooms />
                  </ProtectedRoute>
                } />

                {/* Super Admin Only */}
                <Route path="/admin" element={
                  <ProtectedRoute allowedRoles={['super_admin']}>
                    <AdminPanel />
                  </ProtectedRoute>
                } />
                <Route path="/admin/analytics" element={
                  <ProtectedRoute allowedRoles={['super_admin']}>
                    <AdminAnalytics />
                  </ProtectedRoute>
                } />

                {/* Reports — hotel_admin + super_admin */}
                <Route path="/reports" element={
                  <ProtectedRoute allowedRoles={['hotel_admin', 'super_admin']}>
                    <Reports />
                  </ProtectedRoute>
                } />

                {/* Commission Management — super_admin only */}
                <Route path="/admin/commission" element={
                  <ProtectedRoute allowedRoles={['super_admin']}>
                    <CommissionManagement />
                  </ProtectedRoute>
                } />
              </Routes>
            </main>
            <Footer />
            <Toaster richColors position="top-right" closeButton />
          </div>
        </AuthProvider>
      </BrowserRouter>
    </QueryProvider>
  )
}

export default App
