import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Calendar, Clock, MapPin, Users, CreditCard, Download, Eye, X } from 'lucide-react'
import { bookingAPI } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { Link } from 'react-router-dom'

const Bookings = () => {
  const { isAuthenticated } = useAuth()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [selectedBooking, setSelectedBooking] = useState(null)
  const [showModal, setShowModal] = useState(false)

  useEffect(() => {
    if (isAuthenticated) {
      fetchBookings()
    }
  }, [isAuthenticated, filter])

  const fetchBookings = async () => {
    try {
      setLoading(true)
      const params = filter !== 'all' ? { status: filter } : {}
      const response = await bookingAPI.getMyBookings(params)
      setBookings(response.data.data.bookings)
    } catch (error) {
      console.error('Error fetching bookings:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCancelBooking = async (bookingId) => {
    try {
      await bookingAPI.cancelBooking(bookingId, 'User requested cancellation')
      fetchBookings() // Refresh the list
    } catch (error) {
      console.error('Error cancelling booking:', error)
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-600'
      case 'pending':
        return 'bg-yellow-600'
      case 'cancelled':
        return 'bg-red-600'
      case 'completed':
        return 'bg-blue-600'
      default:
        return 'bg-gray-600'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'confirmed':
        return '✓'
      case 'pending':
        return '⏳'
      case 'cancelled':
        return '✗'
      case 'completed':
        return '🎬'
      default:
        return '?'
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center px-4">
        <div className="text-center">
          <Calendar className="w-16 h-16 text-accent mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-4">Login Required</h2>
          <p className="text-gray-400 mb-6">Please login to view your bookings</p>
          <Link to="/login" className="btn btn-primary">
            Login Now
          </Link>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center">
        <div className="loading-spinner w-12 h-12"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-dark-950 pt-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">My Bookings</h1>
          <p className="text-gray-400 text-lg">
            Manage your movie ticket bookings and view booking history
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="mb-8">
          <div className="flex space-x-1 bg-dark-800 rounded-lg p-1">
            {[
              { key: 'all', label: 'All Bookings' },
              { key: 'pending', label: 'Pending' },
              { key: 'confirmed', label: 'Confirmed' },
              { key: 'completed', label: 'Completed' },
              { key: 'cancelled', label: 'Cancelled' },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setFilter(tab.key)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filter === tab.key
                    ? 'bg-accent text-white'
                    : 'text-gray-400 hover:text-white hover:bg-dark-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Bookings List */}
        {bookings.length > 0 ? (
          <div className="space-y-6">
            {bookings.map((booking, index) => (
              <motion.div
                key={booking._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-dark-900 rounded-xl overflow-hidden"
              >
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-4">
                      <img
                        src={booking.movie?.poster}
                        alt={booking.movie?.title}
                        className="w-16 h-24 object-cover rounded-lg"
                        onError={(e) => {
                          e.target.src = 'https://via.placeholder.com/300x450?text=No+Poster'
                        }}
                      />
                      <div>
                        <h3 className="text-xl font-bold text-white mb-1">
                          {booking.movie?.title}
                        </h3>
                        <div className="flex items-center space-x-4 text-sm text-gray-400 mb-2">
                          <span className="flex items-center space-x-1">
                            <Calendar className="w-4 h-4" />
                            <span>{new Date(booking.showtime.date).toLocaleDateString()}</span>
                          </span>
                          <span className="flex items-center space-x-1">
                            <Clock className="w-4 h-4" />
                            <span>{booking.showtime.time}</span>
                          </span>
                          <span className="flex items-center space-x-1">
                            <MapPin className="w-4 h-4" />
                            <span>{booking.showtime.screen}</span>
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium text-white ${getStatusColor(booking.status)}`}>
                            {getStatusIcon(booking.status)} {booking.status.toUpperCase()}
                          </span>
                          <span className="bg-dark-700 text-white px-3 py-1 rounded-full text-xs">
                            {booking.movieType}
                          </span>
                          <span className="bg-dark-700 text-white px-3 py-1 rounded-full text-xs">
                            {booking.movieFormat}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-2xl font-bold text-accent mb-1">
                        ₹{booking.pricing.finalAmount}
                      </div>
                      <div className="text-sm text-gray-400 mb-3">
                        Booking #{booking.bookingReference}
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => {
                            setSelectedBooking(booking)
                            setShowModal(true)
                          }}
                          className="btn btn-secondary btn-sm flex items-center space-x-1"
                        >
                          <Eye className="w-4 h-4" />
                          <span>View</span>
                        </button>
                        {booking.status === 'confirmed' && (
                          <button
                            onClick={() => handleCancelBooking(booking._id)}
                            className="btn btn-danger btn-sm"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-4 border-t border-dark-700">
                    <div className="flex items-center space-x-2">
                      <Users className="w-4 h-4 text-accent" />
                      <span className="text-gray-300">{booking.seats.count} Tickets</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <CreditCard className="w-4 h-4 text-accent" />
                      <span className="text-gray-300 capitalize">
                        {booking.paymentMethod.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Calendar className="w-4 h-4 text-accent" />
                      <span className="text-gray-300">
                        Booked on {new Date(booking.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Download className="w-4 h-4 text-accent" />
                      <button className="text-accent hover:text-accent-400 transition-colors">
                        Download Ticket
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          // Empty State
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-16"
          >
            <Calendar className="w-24 h-24 text-gray-600 mx-auto mb-6" />
            <h2 className="text-3xl font-bold text-white mb-4">No Bookings Found</h2>
            <p className="text-gray-400 text-lg mb-8 max-w-md mx-auto">
              {filter === 'all' 
                ? "You haven't made any bookings yet. Start by exploring our movie collection."
                : `No ${filter} bookings found. Try changing the filter or make a new booking.`
              }
            </p>
            <Link to="/movies" className="btn btn-primary text-lg px-8 py-3">
              Book Movie Tickets
            </Link>
          </motion.div>
        )}

        {/* Booking Detail Modal */}
        {showModal && selectedBooking && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-dark-900 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-white">Booking Details</h2>
                  <button
                    onClick={() => setShowModal(false)}
                    className="p-2 text-gray-400 hover:text-white transition-colors"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <div className="space-y-6">
                  {/* Movie Info */}
                  <div className="flex items-center space-x-4">
                    <img
                      src={selectedBooking.movie?.poster}
                      alt={selectedBooking.movie?.title}
                      className="w-20 h-30 object-cover rounded-lg"
                    />
                    <div>
                      <h3 className="text-xl font-bold text-white mb-2">
                        {selectedBooking.movie?.title}
                      </h3>
                      <div className="space-y-1 text-sm text-gray-400">
                        <p>{selectedBooking.movie?.genre}</p>
                        <p>{selectedBooking.movie?.runtime}</p>
                      </div>
                    </div>
                  </div>

                  {/* Booking Info */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-dark-800 rounded-lg p-4">
                      <h4 className="font-semibold text-white mb-2">Show Details</h4>
                      <div className="space-y-1 text-sm text-gray-300">
                        <p>Date: {new Date(selectedBooking.showtime.date).toLocaleDateString()}</p>
                        <p>Time: {selectedBooking.showtime.time}</p>
                        <p>Screen: {selectedBooking.showtime.screen}</p>
                        <p>Format: {selectedBooking.movieType} - {selectedBooking.movieFormat}</p>
                      </div>
                    </div>

                    <div className="bg-dark-800 rounded-lg p-4">
                      <h4 className="font-semibold text-white mb-2">Booking Info</h4>
                      <div className="space-y-1 text-sm text-gray-300">
                        <p>Reference: {selectedBooking.bookingReference}</p>
                        <p>Seats: {selectedBooking.seats.count} tickets</p>
                        <p>Status: {selectedBooking.status}</p>
                        <p>Payment: {selectedBooking.paymentMethod.replace('_', ' ')}</p>
                      </div>
                    </div>
                  </div>

                  {/* Pricing */}
                  <div className="bg-dark-800 rounded-lg p-4">
                    <h4 className="font-semibold text-white mb-3">Price Breakdown</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between text-gray-300">
                        <span>Base Price</span>
                        <span>₹{selectedBooking.pricing.basePrice}</span>
                      </div>
                      {selectedBooking.pricing.discount.amount > 0 && (
                        <div className="flex justify-between text-green-400">
                          <span>Discount ({selectedBooking.pricing.discount.couponCode})</span>
                          <span>-₹{selectedBooking.pricing.discount.amount}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-gray-300">
                        <span>Taxes & Fees</span>
                        <span>₹{selectedBooking.pricing.taxes}</span>
                      </div>
                      <hr className="border-dark-600" />
                      <div className="flex justify-between text-white font-semibold text-lg">
                        <span>Total</span>
                        <span>₹{selectedBooking.pricing.finalAmount}</span>
                      </div>
                    </div>
                  </div>

                  {/* Customer Info */}
                  <div className="bg-dark-800 rounded-lg p-4">
                    <h4 className="font-semibold text-white mb-3">Customer Information</h4>
                    <div className="space-y-1 text-sm text-gray-300">
                      <p>Name: {selectedBooking.customerInfo.name}</p>
                      <p>Email: {selectedBooking.customerInfo.email}</p>
                      <p>Phone: {selectedBooking.customerInfo.phone}</p>
                    </div>
                  </div>
                </div>

                <div className="flex space-x-4 mt-6">
                  <button className="btn btn-primary flex-1">
                    Download Ticket
                  </button>
                  {selectedBooking.status === 'confirmed' && (
                    <button
                      onClick={() => {
                        handleCancelBooking(selectedBooking._id)
                        setShowModal(false)
                      }}
                      className="btn btn-danger"
                    >
                      Cancel Booking
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Bookings
