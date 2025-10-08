import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { User, UserPlus, Film, MapPin, ArrowRight } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

const AuthCheck = () => {
  const navigate = useNavigate()
  const { isAuthenticated, user } = useAuth()

  useEffect(() => {
    // Check if user is already authenticated
    if (isAuthenticated) {
      // If authenticated, go directly to home
      setTimeout(() => {
        navigate('/home')
      }, 2000)
    }
  }, [isAuthenticated, navigate])

  const selectedCity = JSON.parse(localStorage.getItem('selectedCity') || '{}')

  const handleLogin = () => {
    navigate('/login', { state: { from: '/home' } })
  }

  const handleRegister = () => {
    navigate('/register', { state: { from: '/home' } })
  }

  const handleSkip = () => {
    // Allow browsing without login
    navigate('/home')
  }

  if (isAuthenticated) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="w-20 h-20 bg-accent rounded-full flex items-center justify-center mx-auto mb-6">
            <User className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-4">
            Welcome back, {user?.name}!
          </h2>
          <p className="text-gray-400 mb-6">
            Redirecting you to CinemaHub...
          </p>
          <div className="loading-spinner w-8 h-8 mx-auto"></div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-dark-950 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          {/* Location Confirmation */}
          <div className="bg-dark-800 rounded-xl p-6 mb-8 border border-accent/20">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <MapPin className="w-6 h-6 text-accent" />
              <div>
                <h3 className="text-lg font-semibold text-white">
                  {selectedCity.name || 'Your Location'}
                </h3>
                <p className="text-gray-400 text-sm">
                  {selectedCity.state || 'Selected City'}
                </p>
              </div>
            </div>
            <p className="text-gray-300 text-sm">
              {selectedCity.theaters || 0} theaters available
            </p>
          </div>

          <div className="flex items-center justify-center space-x-3 mb-6">
            <Film className="w-10 h-10 text-accent" />
            <h1 className="text-4xl font-bold text-white">
              Cinema<span className="text-accent">Hub</span>
            </h1>
          </div>
          
          <h2 className="text-2xl font-bold text-white mb-4">
            Ready to Book Your Movie?
          </h2>
          <p className="text-gray-400 mb-8">
            Sign in to your account or create a new one to get personalized recommendations and manage your bookings
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-4"
        >
          {/* Login Button */}
          <button
            onClick={handleLogin}
            className="w-full btn btn-primary text-lg py-4 flex items-center justify-center space-x-3"
          >
            <User className="w-5 h-5" />
            <span>Sign In to Your Account</span>
            <ArrowRight className="w-5 h-5" />
          </button>

          {/* Register Button */}
          <button
            onClick={handleRegister}
            className="w-full btn btn-secondary text-lg py-4 flex items-center justify-center space-x-3"
          >
            <UserPlus className="w-5 h-5" />
            <span>Create New Account</span>
            <ArrowRight className="w-5 h-5" />
          </button>

          {/* Skip Button */}
          <div className="text-center pt-4">
            <button
              onClick={handleSkip}
              className="text-gray-400 hover:text-white transition-colors underline"
            >
              Continue without account (Limited features)
            </button>
          </div>
        </motion.div>

        {/* Benefits Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-12 bg-dark-800 rounded-xl p-6"
        >
          <h3 className="text-lg font-semibold text-white mb-4 text-center">
            Why Create an Account?
          </h3>
          <div className="space-y-3 text-sm text-gray-300">
            <div className="flex items-center space-x-3">
              <span className="text-accent">✓</span>
              <span>Save favorite movies and theaters</span>
            </div>
            <div className="flex items-center space-x-3">
              <span className="text-accent">✓</span>
              <span>Get personalized movie recommendations</span>
            </div>
            <div className="flex items-center space-x-3">
              <span className="text-accent">✓</span>
              <span>Quick booking with saved preferences</span>
            </div>
            <div className="flex items-center space-x-3">
              <span className="text-accent">✓</span>
              <span>Exclusive offers and early access</span>
            </div>
            <div className="flex items-center space-x-3">
              <span className="text-accent">✓</span>
              <span>Booking history and digital tickets</span>
            </div>
          </div>
        </motion.div>

        {/* Demo Account Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-6 bg-accent/10 border border-accent/20 rounded-xl p-4"
        >
          <h4 className="text-accent font-semibold mb-2 text-center">Demo Account</h4>
          <div className="text-sm text-gray-300 space-y-1">
            <p><strong>Email:</strong> demo@cinemahub.com</p>
            <p><strong>Password:</strong> demo123</p>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default AuthCheck
