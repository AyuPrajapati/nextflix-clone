import { useState, useEffect } from 'react'
import { X, Calendar, Clock, MapPin, Users, CreditCard, Smartphone, Wallet } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { bookingAPI } from '../../services/api'
import toast from 'react-hot-toast'
import MovieTypeSelector from './MovieTypeSelector'
import PaymentMethodSelector from './PaymentMethodSelector'
import SeatSelector from './SeatSelector'
import PricingCalculator from './PricingCalculator'

const BookingModal = ({ isOpen, onClose, movie }) => {
  const { user, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [currentStep, setCurrentStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  
  const [bookingData, setBookingData] = useState({
    movieType: '2D',
    movieFormat: 'Standard',
    showtime: '',
    date: '',
    seats: {
      count: 1,
      numbers: [],
    },
    paymentMethod: 'credit_card',
    paymentDetails: {},
    couponCode: '',
    customerInfo: {
      name: user?.name || '',
      email: user?.email || '',
      phone: '',
    },
  })

  const [pricing, setPricing] = useState({
    basePrice: 12,
    typeMultiplier: 1,
    formatMultiplier: 1,
    timeMultiplier: 1,
    subtotal: 0,
    discount: 0,
    taxes: 0,
    total: 0,
  })

  const [availableShowtimes] = useState([
    { time: '09:00 AM', period: 'morning', screen: 'Screen 1' },
    { time: '12:30 PM', period: 'afternoon', screen: 'Screen 2' },
    { time: '03:45 PM', period: 'afternoon', screen: 'Screen 1' },
    { time: '06:30 PM', period: 'evening', screen: 'Screen 3' },
    { time: '09:15 PM', period: 'night', screen: 'Screen 2' },
    { time: '11:45 PM', period: 'night', screen: 'Screen 1' },
  ])

  const movieTypes = [
    { 
      id: '2D', 
      name: '2D Standard', 
      description: 'Classic cinema experience',
      multiplier: 1.0,
      icon: '🎬'
    },
    { 
      id: '3D', 
      name: '3D Experience', 
      description: 'Immersive 3D visuals',
      multiplier: 1.5,
      icon: '🥽'
    },
    { 
      id: '4D', 
      name: '4D Motion', 
      description: 'Motion seats with effects',
      multiplier: 2.0,
      icon: '🎢'
    },
    { 
      id: 'IMAX', 
      name: 'IMAX', 
      description: 'Giant screen experience',
      multiplier: 1.8,
      icon: '📽️'
    },
    { 
      id: 'DOLBY', 
      name: 'Dolby Atmos', 
      description: 'Premium sound experience',
      multiplier: 1.6,
      icon: '🔊'
    },
  ]

  const movieFormats = [
    { 
      id: 'Standard', 
      name: 'Standard Seating', 
      description: 'Regular cinema seats',
      multiplier: 1.0,
      icon: '💺'
    },
    { 
      id: 'Premium', 
      name: 'Premium Seating', 
      description: 'Extra comfortable seats',
      multiplier: 1.3,
      icon: '🛋️'
    },
    { 
      id: 'VIP', 
      name: 'VIP Experience', 
      description: 'Luxury seating with service',
      multiplier: 1.8,
      icon: '👑'
    },
    { 
      id: 'Recliner', 
      name: 'Recliner Seats', 
      description: 'Fully reclining luxury seats',
      multiplier: 2.2,
      icon: '🏖️'
    },
  ]

  const steps = [
    { id: 1, title: 'Movie Type', icon: '🎬' },
    { id: 2, title: 'Schedule', icon: '📅' },
    { id: 3, title: 'Seats', icon: '💺' },
    { id: 4, title: 'Payment', icon: '💳' },
    { id: 5, title: 'Confirm', icon: '✅' },
  ]

  useEffect(() => {
    calculatePricing()
  }, [bookingData.movieType, bookingData.movieFormat, bookingData.showtime, bookingData.seats.count, bookingData.couponCode])

  const calculatePricing = async () => {
    const typeMultiplier = movieTypes.find(t => t.id === bookingData.movieType)?.multiplier || 1
    const formatMultiplier = movieFormats.find(f => f.id === bookingData.movieFormat)?.multiplier || 1
    
    let timeMultiplier = 1
    if (bookingData.showtime) {
      const showtime = availableShowtimes.find(s => s.time === bookingData.showtime)
      const timeMultipliers = {
        morning: 0.8,
        afternoon: 1.0,
        evening: 1.2,
        night: 1.4,
      }
      timeMultiplier = timeMultipliers[showtime?.period] || 1
    }

    const basePrice = 12
    const subtotal = basePrice * typeMultiplier * formatMultiplier * timeMultiplier * bookingData.seats.count
    
    let discount = 0
    if (bookingData.couponCode) {
      try {
        const response = await bookingAPI.validateCoupon({
          couponCode: bookingData.couponCode,
          amount: subtotal,
        })
        if (response.data.success) {
          discount = response.data.data.discount
        }
      } catch (error) {
        console.error('Coupon validation error:', error)
      }
    }

    const taxes = Math.round((subtotal - discount) * 0.18 * 100) / 100 // 18% GST
    const total = subtotal - discount + taxes

    setPricing({
      basePrice,
      typeMultiplier,
      formatMultiplier,
      timeMultiplier,
      subtotal: Math.round(subtotal * 100) / 100,
      discount,
      taxes,
      total: Math.round(total * 100) / 100,
    })
  }

  const handleNext = () => {
    if (currentStep < 5) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleBookingSubmit = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to book tickets')
      return
    }

    try {
      setIsLoading(true)
      
      const bookingPayload = {
        movieId: movie._id,
        movieType: bookingData.movieType,
        movieFormat: bookingData.movieFormat,
        showtime: {
          time: bookingData.showtime,
          date: bookingData.date || new Date().toISOString().split('T')[0],
          screen: availableShowtimes.find(s => s.time === bookingData.showtime)?.screen || 'Screen 1',
        },
        seats: bookingData.seats,
        resolution: {
          quality: '1080p',
          price: pricing.total,
        },
        customerInfo: bookingData.customerInfo,
        couponCode: bookingData.couponCode,
        paymentMethod: bookingData.paymentMethod,
        paymentDetails: bookingData.paymentDetails,
      }

      // Simulate booking creation
      const bookingReference = 'CHB' + Math.random().toString(36).substr(2, 9).toUpperCase()
      
      // Simulate payment processing
      toast.loading('Processing payment...', { id: 'payment' })
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      toast.success('Payment successful!', { id: 'payment' })
      
      // Prepare data for success page
      const successData = {
        bookingReference,
        movie: {
          title: movie.title,
          poster: movie.poster,
          rating: movie.rating
        },
        showtime: {
          date: bookingData.date || new Date().toISOString().split('T')[0],
          time: bookingData.showtime,
          screen: availableShowtimes.find(s => s.time === bookingData.showtime)?.screen || 'Screen 1'
        },
        seats: bookingData.seats,
        movieType: bookingData.movieType,
        movieFormat: bookingData.movieFormat,
        totalAmount: pricing.total,
        paymentMethod: bookingData.paymentMethod,
        customerInfo: bookingData.customerInfo
      }
      
      onClose()
      
      // Navigate to success page
      navigate('/payment-success', { 
        state: { bookingData: successData }
      })
      
    } catch (error) {
      console.error('Booking error:', error)
      toast.error('Booking failed. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const updateBookingData = (field, value) => {
    setBookingData(prev => ({
      ...prev,
      [field]: value,
    }))
  }

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75 p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="w-full max-w-4xl max-h-[90vh] bg-dark-900 rounded-2xl shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-dark-700">
            <div className="flex items-center space-x-4">
              <img
                src={movie?.poster}
                alt={movie?.title}
                className="w-16 h-24 object-cover rounded-lg"
              />
              <div>
                <h2 className="text-2xl font-bold text-white">{movie?.title}</h2>
                <p className="text-gray-400">{movie?.genre} • {movie?.runtime}</p>
                <div className="flex items-center space-x-2 mt-1">
                  <span className="text-yellow-400">⭐</span>
                  <span className="text-gray-300">{movie?.rating}/10</span>
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-white transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Progress Steps */}
          <div className="flex items-center justify-center p-4 border-b border-dark-700">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div className={`flex items-center justify-center w-10 h-10 rounded-full ${
                  currentStep >= step.id 
                    ? 'bg-accent text-white' 
                    : 'bg-dark-700 text-gray-400'
                }`}>
                  <span className="text-lg">{step.icon}</span>
                </div>
                <div className="ml-2 mr-4">
                  <p className={`text-sm font-medium ${
                    currentStep >= step.id ? 'text-white' : 'text-gray-400'
                  }`}>
                    {step.title}
                  </p>
                </div>
                {index < steps.length - 1 && (
                  <div className={`w-8 h-0.5 mr-4 ${
                    currentStep > step.id ? 'bg-accent' : 'bg-dark-700'
                  }`} />
                )}
              </div>
            ))}
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto max-h-[60vh]">
            {currentStep === 1 && (
              <MovieTypeSelector
                movieTypes={movieTypes}
                movieFormats={movieFormats}
                selectedType={bookingData.movieType}
                selectedFormat={bookingData.movieFormat}
                onTypeChange={(type) => updateBookingData('movieType', type)}
                onFormatChange={(format) => updateBookingData('movieFormat', format)}
              />
            )}

            {currentStep === 2 && (
              <div className="space-y-6">
                <h3 className="text-xl font-semibold text-white mb-4">Select Date & Time</h3>
                
                {/* Date Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Select Date
                  </label>
                  <input
                    type="date"
                    value={bookingData.date}
                    onChange={(e) => updateBookingData('date', e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="input"
                  />
                </div>

                {/* Showtime Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Select Showtime
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {availableShowtimes.map((showtime) => (
                      <button
                        key={showtime.time}
                        onClick={() => updateBookingData('showtime', showtime.time)}
                        className={`p-4 rounded-lg border text-left transition-all ${
                          bookingData.showtime === showtime.time
                            ? 'border-accent bg-accent bg-opacity-20 text-white'
                            : 'border-dark-600 bg-dark-800 text-gray-300 hover:border-accent hover:bg-dark-700'
                        }`}
                      >
                        <div className="flex items-center space-x-2 mb-1">
                          <Clock className="w-4 h-4" />
                          <span className="font-medium">{showtime.time}</span>
                        </div>
                        <div className="flex items-center space-x-2 text-sm text-gray-400">
                          <MapPin className="w-3 h-3" />
                          <span>{showtime.screen}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <SeatSelector
                seatCount={bookingData.seats.count}
                selectedSeats={bookingData.seats.numbers}
                onSeatCountChange={(count) => updateBookingData('seats', { ...bookingData.seats, count })}
                onSeatsChange={(seats) => updateBookingData('seats', { ...bookingData.seats, numbers: seats })}
              />
            )}

            {currentStep === 4 && (
              <PaymentMethodSelector
                selectedMethod={bookingData.paymentMethod}
                paymentDetails={bookingData.paymentDetails}
                onMethodChange={(method) => updateBookingData('paymentMethod', method)}
                onDetailsChange={(details) => updateBookingData('paymentDetails', details)}
                customerInfo={bookingData.customerInfo}
                onCustomerInfoChange={(info) => updateBookingData('customerInfo', info)}
                couponCode={bookingData.couponCode}
                onCouponChange={(code) => updateBookingData('couponCode', code)}
              />
            )}

            {currentStep === 5 && (
              <div className="space-y-6">
                <h3 className="text-xl font-semibold text-white mb-4">Booking Summary</h3>
                
                <div className="bg-dark-800 rounded-lg p-4 space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-300">Movie Type:</span>
                    <span className="text-white font-medium">{bookingData.movieType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-300">Format:</span>
                    <span className="text-white font-medium">{bookingData.movieFormat}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-300">Showtime:</span>
                    <span className="text-white font-medium">{bookingData.showtime}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-300">Seats:</span>
                    <span className="text-white font-medium">{bookingData.seats.count} tickets</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-300">Payment Method:</span>
                    <span className="text-white font-medium capitalize">{bookingData.paymentMethod.replace('_', ' ')}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Pricing Sidebar */}
          <PricingCalculator pricing={pricing} />

          {/* Footer */}
          <div className="flex items-center justify-between p-6 border-t border-dark-700">
            <button
              onClick={handlePrevious}
              disabled={currentStep === 1}
              className="btn btn-secondary disabled:opacity-50"
            >
              Previous
            </button>
            
            <div className="text-center">
              <p className="text-2xl font-bold text-accent">₹{pricing.total}</p>
              <p className="text-sm text-gray-400">Total Amount</p>
            </div>
            
            {currentStep < 5 ? (
              <button
                onClick={handleNext}
                disabled={
                  (currentStep === 1 && (!bookingData.movieType || !bookingData.movieFormat)) ||
                  (currentStep === 2 && (!bookingData.showtime || !bookingData.date)) ||
                  (currentStep === 3 && bookingData.seats.count === 0) ||
                  (currentStep === 4 && !bookingData.paymentMethod)
                }
                className="btn btn-primary disabled:opacity-50"
              >
                Next
              </button>
            ) : (
              <button
                onClick={handleBookingSubmit}
                disabled={isLoading}
                className="btn btn-primary disabled:opacity-50"
              >
                {isLoading ? 'Processing...' : 'Confirm Booking'}
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}

export default BookingModal
