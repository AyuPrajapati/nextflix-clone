import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { 
  Calendar, Clock, MapPin, Users, CreditCard, Download, 
  ArrowLeft, CheckCircle, XCircle, AlertCircle, Film 
} from 'lucide-react'
import { bookingAPI } from '../services/api'

const BookingDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchBookingDetails()
  }, [id])

  const fetchBookingDetails = async () => {
    try {
      setLoading(true)
      const response = await bookingAPI.getBookingById(id)
      setBooking(response.data.data)
    } catch (error) {
      console.error('Error fetching booking details:', error)
      navigate('/bookings')
    } finally {
      setLoading(false)
    }
  }

  const handleCancelBooking = async () => {
    if (window.confirm('Are you sure you want to cancel this booking?')) {
      try {
        await bookingAPI.cancelBooking(id, 'User requested cancellation')
        fetchBookingDetails() // Refresh booking details
      } catch (error) {
        console.error('Error cancelling booking:', error)
      }
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircle className="w-6 h-6 text-green-500" />
      case 'pending':
        return <AlertCircle className="w-6 h-6 text-yellow-500" />
      case 'cancelled':
        return <XCircle className="w-6 h-6 text-red-500" />
      case 'completed':
        return <CheckCircle className="w-6 h-6 text-blue-500" />
      default:
        return <AlertCircle className="w-6 h-6 text-gray-500" />
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed':
        return 'text-green-500 bg-green-500/20 border-green-500/30'
      case 'pending':
        return 'text-yellow-500 bg-yellow-500/20 border-yellow-500/30'
      case 'cancelled':
        return 'text-red-500 bg-red-500/20 border-red-500/30'
      case 'completed':
        return 'text-blue-500 bg-blue-500/20 border-blue-500/30'
      default:
        return 'text-gray-500 bg-gray-500/20 border-gray-500/30'
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center">
        <div className="loading-spinner w-12 h-12"></div>
      </div>
    )
  }

  if (!booking) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white mb-4">Booking not found</h2>
          <button onClick={() => navigate('/bookings')} className="btn btn-primary">
            Back to Bookings
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-dark-950 pt-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/bookings')}
            className="btn btn-ghost mb-6 flex items-center space-x-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Bookings</span>
          </button>
          
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">Booking Details</h1>
              <p className="text-gray-400 text-lg">Reference: {booking.bookingReference}</p>
            </div>
            
            <div className={`flex items-center space-x-2 px-4 py-2 rounded-lg border ${getStatusColor(booking.status)}`}>
              {getStatusIcon(booking.status)}
              <span className="font-semibold capitalize">{booking.status}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Movie Information */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-dark-900 rounded-xl p-6"
            >
              <h2 className="text-2xl font-bold text-white mb-6">Movie Information</h2>
              
              <div className="flex items-start space-x-6">
                <img
                  src={booking.movie?.poster}
                  alt={booking.movie?.title}
                  className="w-32 h-48 object-cover rounded-lg"
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/300x450?text=No+Poster'
                  }}
                />
                
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-white mb-3">{booking.movie?.title}</h3>
                  
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="flex items-center space-x-2 text-gray-300">
                      <Calendar className="w-4 h-4" />
                      <span>{new Date(booking.showtime.date).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-gray-300">
                      <Clock className="w-4 h-4" />
                      <span>{booking.showtime.time}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-gray-300">
                      <MapPin className="w-4 h-4" />
                      <span>{booking.showtime.screen}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-gray-300">
                      <Film className="w-4 h-4" />
                      <span>{booking.movieType} - {booking.movieFormat}</span>
                    </div>
                  </div>
                  
                  <div className="flex space-x-2">
                    <span className="bg-accent text-white px-3 py-1 rounded-full text-sm">
                      {booking.movieType}
                    </span>
                    <span className="bg-dark-700 text-white px-3 py-1 rounded-full text-sm">
                      {booking.movieFormat}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Booking Details */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-dark-900 rounded-xl p-6"
            >
              <h2 className="text-2xl font-bold text-white mb-6">Booking Details</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-2">Seats</h3>
                    <div className="flex items-center space-x-2">
                      <Users className="w-5 h-5 text-accent" />
                      <span className="text-gray-300">{booking.seats.count} tickets</span>
                    </div>
                    {booking.seats.numbers.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-2">
                        {booking.seats.numbers.map((seat, index) => (
                          <span key={index} className="bg-accent text-white px-2 py-1 rounded text-sm">
                            {seat}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-2">Payment Method</h3>
                    <div className="flex items-center space-x-2">
                      <CreditCard className="w-5 h-5 text-accent" />
                      <span className="text-gray-300 capitalize">
                        {booking.paymentMethod.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-2">Booking Date</h3>
                    <p className="text-gray-300">
                      {new Date(booking.createdAt).toLocaleDateString()} at{' '}
                      {new Date(booking.createdAt).toLocaleTimeString()}
                    </p>
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-2">Payment Status</h3>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      booking.paymentStatus === 'completed' 
                        ? 'bg-green-600 text-white' 
                        : 'bg-yellow-600 text-white'
                    }`}>
                      {booking.paymentStatus.charAt(0).toUpperCase() + booking.paymentStatus.slice(1)}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Customer Information */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-dark-900 rounded-xl p-6"
            >
              <h2 className="text-2xl font-bold text-white mb-6">Customer Information</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <h3 className="text-sm font-medium text-gray-400 mb-1">Name</h3>
                  <p className="text-white">{booking.customerInfo.name}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-400 mb-1">Email</h3>
                  <p className="text-white">{booking.customerInfo.email}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-400 mb-1">Phone</h3>
                  <p className="text-white">{booking.customerInfo.phone}</p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Price Breakdown */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-dark-900 rounded-xl p-6"
            >
              <h2 className="text-xl font-bold text-white mb-4">Price Breakdown</h2>
              
              <div className="space-y-3">
                <div className="flex justify-between text-gray-300">
                  <span>Base Price</span>
                  <span>₹{booking.pricing.basePrice}</span>
                </div>
                
                {booking.pricing.discount.amount > 0 && (
                  <div className="flex justify-between text-green-400">
                    <span>Discount ({booking.pricing.discount.couponCode})</span>
                    <span>-₹{booking.pricing.discount.amount}</span>
                  </div>
                )}
                
                <div className="flex justify-between text-gray-300">
                  <span>Taxes & Fees</span>
                  <span>₹{booking.pricing.taxes}</span>
                </div>
                
                <hr className="border-dark-600" />
                
                <div className="flex justify-between text-white font-bold text-lg">
                  <span>Total Paid</span>
                  <span className="text-accent">₹{booking.pricing.finalAmount}</span>
                </div>
              </div>
            </motion.div>

            {/* Actions */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-dark-900 rounded-xl p-6"
            >
              <h2 className="text-xl font-bold text-white mb-4">Actions</h2>
              
              <div className="space-y-3">
                <button className="w-full btn btn-primary flex items-center justify-center space-x-2">
                  <Download className="w-4 h-4" />
                  <span>Download Ticket</span>
                </button>
                
                {booking.status === 'confirmed' && (
                  <button
                    onClick={handleCancelBooking}
                    className="w-full btn btn-danger"
                  >
                    Cancel Booking
                  </button>
                )}
                
                <button className="w-full btn btn-secondary">
                  Contact Support
                </button>
              </div>
            </motion.div>

            {/* QR Code (if available) */}
            {booking.qrCode && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 }}
                className="bg-dark-900 rounded-xl p-6 text-center"
              >
                <h2 className="text-xl font-bold text-white mb-4">QR Code</h2>
                <div className="bg-white p-4 rounded-lg inline-block">
                  <img src={booking.qrCode} alt="Booking QR Code" className="w-32 h-32" />
                </div>
                <p className="text-gray-400 text-sm mt-2">
                  Show this QR code at the cinema for entry
                </p>
              </motion.div>
            )}

            {/* Booking Timeline */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 }}
              className="bg-dark-900 rounded-xl p-6"
            >
              <h2 className="text-xl font-bold text-white mb-4">Booking Timeline</h2>
              
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 bg-accent rounded-full"></div>
                  <div>
                    <p className="text-white font-medium">Booking Created</p>
                    <p className="text-gray-400 text-sm">
                      {new Date(booking.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
                
                {booking.status === 'confirmed' && (
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <div>
                      <p className="text-white font-medium">Payment Confirmed</p>
                      <p className="text-gray-400 text-sm">
                        {new Date(booking.updatedAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                )}
                
                {booking.status === 'cancelled' && booking.cancelledAt && (
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <div>
                      <p className="text-white font-medium">Booking Cancelled</p>
                      <p className="text-gray-400 text-sm">
                        {new Date(booking.cancelledAt).toLocaleString()}
                      </p>
                      {booking.cancellationReason && (
                        <p className="text-gray-500 text-xs">
                          Reason: {booking.cancellationReason}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default BookingDetail
