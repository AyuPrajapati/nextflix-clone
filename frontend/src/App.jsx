import { Routes, Route, useLocation } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { MovieProvider } from './contexts/MovieContext'
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import LandingPage from './pages/LandingPage'
import LocationSelect from './pages/LocationSelect'
import AuthCheck from './pages/AuthCheck'
import Home from './pages/Home'
import Movies from './pages/Movies'
import MovieDetail from './pages/MovieDetail'
import Favorites from './pages/Favorites'
import Profile from './pages/Profile'
import Bookings from './pages/Bookings'
import BookingDetail from './pages/BookingDetail'
import PaymentSuccess from './pages/PaymentSuccess'
import Login from './pages/Login'
import Register from './pages/Register'
import TestRegistration from './pages/TestRegistration'
import NotFound from './pages/NotFound'
import ProtectedRoute from './components/auth/ProtectedRoute'

function App() {
  const location = useLocation()
  
  // Pages where Navbar and Footer should be hidden
  const hideNavFooter = ['/', '/location-select', '/auth-check', '/login', '/register'].includes(location.pathname)

  return (
    <AuthProvider>
      <MovieProvider>
        <div className="min-h-screen bg-dark-950 text-white">
          {!hideNavFooter && <Navbar />}
          
          <main className={!hideNavFooter ? "pt-20" : ""}>
            <Routes>
              {/* Landing Flow */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/location-select" element={<LocationSelect />} />
              <Route path="/auth-check" element={<AuthCheck />} />
              
              {/* Authentication */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/test-registration" element={<TestRegistration />} />
              
              {/* Main App Routes */}
              <Route path="/home" element={<Home />} />
              <Route path="/movies" element={<Movies />} />
              <Route path="/movies/:id" element={<MovieDetail />} />
              <Route path="/payment-success" element={<PaymentSuccess />} />
              
              {/* Protected routes */}
              <Route path="/favorites" element={
                <ProtectedRoute>
                  <Favorites />
                </ProtectedRoute>
              } />
              <Route path="/profile" element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              } />
              <Route path="/bookings" element={
                <ProtectedRoute>
                  <Bookings />
                </ProtectedRoute>
              } />
              <Route path="/bookings/:id" element={
                <ProtectedRoute>
                  <BookingDetail />
                </ProtectedRoute>
              } />
              
              {/* 404 route */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
          
          {!hideNavFooter && <Footer />}
        </div>
      </MovieProvider>
    </AuthProvider>
  )
}

export default App
