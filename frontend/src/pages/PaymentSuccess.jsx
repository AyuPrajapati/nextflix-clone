import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useNavigate, useLocation } from 'react-router-dom'
import { 
  CheckCircle, Download, Calendar, Clock, MapPin, 
  Users, Film, Star, Share2, Home, Ticket 
} from 'lucide-react'

const PaymentSuccess = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [countdown, setCountdown] = useState(10)
  
  // Get booking data from navigation state
  const bookingData = location.state?.bookingData || {
    bookingReference: 'CHB' + Math.random().toString(36).substr(2, 9).toUpperCase(),
    movie: {
      title: 'Sample Movie',
      poster: 'https://via.placeholder.com/300x450?text=Movie+Poster',
      rating: '8.5'
    },
    showtime: {
      date: new Date().toISOString().split('T')[0],
      time: '7:00 PM',
      screen: 'Screen 1'
    },
    seats: {
      count: 2,
      numbers: ['A5', 'A6']
    },
    movieType: '3D',
    movieFormat: 'Premium',
    totalAmount: 450,
    paymentMethod: 'Credit Card'
  }

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer)
          navigate('/bookings')
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [navigate])

  const handleDownloadTicket = () => {
    // Simulate ticket download
    const ticketData = {
      ...bookingData,
      qrCode: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='
    }
    
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(ticketData, null, 2))
    const downloadAnchorNode = document.createElement('a')
    downloadAnchorNode.setAttribute("href", dataStr)
    downloadAnchorNode.setAttribute("download", `ticket-${bookingData.bookingReference}.json`)
    document.body.appendChild(downloadAnchorNode)
    downloadAnchorNode.click()
    downloadAnchorNode.remove()
  }

  const handleShare = async () => {
    const shareData = {
      title: 'Movie Ticket Booked!',
      text: `Just booked tickets for ${bookingData.movie.title} at CinemaHub!`,
      url: window.location.origin
    }

    if (navigator.share) {
      try {
        await navigator.share(shareData)
      } catch (error) {
        console.log('Error sharing:', error)
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(`Just booked tickets for ${bookingData.movie.title} at CinemaHub! ${window.location.origin}`)
      alert('Booking details copied to clipboard!')
    }
  }

  return (
    <div className="min-h-screen bg-dark-950 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Success Animation */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", duration: 0.8 }}
          className="text-center mb-8"
        >
          <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Booking Confirmed! 🎉
          </h1>
          <p className="text-xl text-gray-300 mb-2">
            Your movie tickets have been successfully booked
          </p>
          <p className="text-accent font-semibold">
            Booking Reference: {bookingData.bookingReference}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Ticket Details */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-dark-900 rounded-2xl overflow-hidden shadow-2xl"
            >
              {/* Ticket Header */}
              <div className="bg-gradient-to-r from-accent to-accent-600 p-6 text-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Film className="w-8 h-8" />
                    <div>
                      <h2 className="text-2xl font-bold">CinemaHub</h2>
                      <p className="opacity-90">Digital Movie Ticket</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm opacity-90">Booking ID</p>
                    <p className="font-mono font-bold">{bookingData.bookingReference}</p>
                  </div>
                </div>
              </div>

              {/* Movie Information */}
              <div className="p-6">
                <div className="flex items-start space-x-6 mb-6">
                  <img
                    src={bookingData.movie.poster}
                    alt={bookingData.movie.title}
                    className="w-24 h-36 object-cover rounded-lg"
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/300x450?text=Movie+Poster'
                    }}
                  />
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold text-white mb-2">
                      {bookingData.movie.title}
                    </h3>
                    <div className="flex items-center space-x-4 mb-4">
                      <div className="flex items-center space-x-1">
                        <Star className="w-4 h-4 text-yellow-400" />
                        <span className="text-gray-300">{bookingData.movie.rating}/10</span>
                      </div>
                      <span className="bg-accent text-white px-3 py-1 rounded-full text-sm">
                        {bookingData.movieType}
                      </span>
                      <span className="bg-dark-700 text-white px-3 py-1 rounded-full text-sm">
                        {bookingData.movieFormat}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Booking Details Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div className="bg-dark-800 rounded-lg p-4 text-center">
                    <Calendar className="w-6 h-6 text-accent mx-auto mb-2" />
                    <p className="text-gray-400 text-sm">Date</p>
                    <p className="text-white font-semibold">
                      {new Date(bookingData.showtime.date).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="bg-dark-800 rounded-lg p-4 text-center">
                    <Clock className="w-6 h-6 text-accent mx-auto mb-2" />
                    <p className="text-gray-400 text-sm">Time</p>
                    <p className="text-white font-semibold">{bookingData.showtime.time}</p>
                  </div>
                  <div className="bg-dark-800 rounded-lg p-4 text-center">
                    <MapPin className="w-6 h-6 text-accent mx-auto mb-2" />
                    <p className="text-gray-400 text-sm">Screen</p>
                    <p className="text-white font-semibold">{bookingData.showtime.screen}</p>
                  </div>
                  <div className="bg-dark-800 rounded-lg p-4 text-center">
                    <Users className="w-6 h-6 text-accent mx-auto mb-2" />
                    <p className="text-gray-400 text-sm">Seats</p>
                    <p className="text-white font-semibold">{bookingData.seats.count} tickets</p>
                  </div>
                </div>

                {/* Seat Numbers */}
                {bookingData.seats.numbers.length > 0 && (
                  <div className="mb-6">
                    <p className="text-gray-400 text-sm mb-2">Seat Numbers:</p>
                    <div className="flex flex-wrap gap-2">
                      {bookingData.seats.numbers.map((seat, index) => (
                        <span
                          key={index}
                          className="bg-accent text-white px-3 py-1 rounded-lg font-mono"
                        >
                          {seat}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Payment Info */}
                <div className="border-t border-dark-700 pt-6">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-gray-400">Payment Method:</span>
                    <span className="text-white font-semibold">{bookingData.paymentMethod}</span>
                  </div>
                  <div className="flex justify-between items-center text-xl">
                    <span className="text-gray-400">Total Paid:</span>
                    <span className="text-accent font-bold">₹{bookingData.totalAmount}</span>
                  </div>
                </div>
              </div>

              {/* QR Code Section */}
              <div className="bg-dark-800 p-6 text-center border-t border-dark-700">
                <div className="w-32 h-32 bg-white rounded-lg mx-auto mb-4 flex items-center justify-center">
                  <div className="text-black text-xs font-mono">
                    QR CODE<br/>
                    {bookingData.bookingReference}
                  </div>
                </div>
                <p className="text-gray-400 text-sm">
                  Show this QR code at the cinema for entry
                </p>
              </div>
            </motion.div>
          </div>

          {/* Actions Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-dark-900 rounded-xl p-6"
            >
              <h3 className="text-xl font-bold text-white mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <button
                  onClick={handleDownloadTicket}
                  className="w-full btn btn-primary flex items-center justify-center space-x-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Ticket</span>
                </button>
                
                <button
                  onClick={handleShare}
                  className="w-full btn btn-secondary flex items-center justify-center space-x-2"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Share Booking</span>
                </button>
                
                <button
                  onClick={() => navigate('/bookings')}
                  className="w-full btn btn-ghost flex items-center justify-center space-x-2"
                >
                  <Ticket className="w-4 h-4" />
                  <span>View All Bookings</span>
                </button>
              </div>
            </motion.div>

            {/* Important Notes */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.7 }}
              className="bg-dark-900 rounded-xl p-6"
            >
              <h3 className="text-xl font-bold text-white mb-4">Important Notes</h3>
              <div className="space-y-3 text-sm text-gray-300">
                <div className="flex items-start space-x-2">
                  <span className="text-accent mt-1">•</span>
                  <span>Please arrive 15 minutes before showtime</span>
                </div>
                <div className="flex items-start space-x-2">
                  <span className="text-accent mt-1">•</span>
                  <span>Carry a valid ID for verification</span>
                </div>
                <div className="flex items-start space-x-2">
                  <span className="text-accent mt-1">•</span>
                  <span>Show QR code at the entrance</span>
                </div>
                <div className="flex items-start space-x-2">
                  <span className="text-accent mt-1">•</span>
                  <span>No outside food or beverages allowed</span>
                </div>
                <div className="flex items-start space-x-2">
                  <span className="text-accent mt-1">•</span>
                  <span>Cancellation allowed up to 2 hours before showtime</span>
                </div>
              </div>
            </motion.div>

            {/* Auto Redirect */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.9 }}
              className="bg-accent/10 border border-accent/20 rounded-xl p-6 text-center"
            >
              <h4 className="text-accent font-semibold mb-2">Auto Redirect</h4>
              <p className="text-gray-300 text-sm mb-3">
                Redirecting to bookings page in
              </p>
              <div className="text-3xl font-bold text-accent mb-3">
                {countdown}s
              </div>
              <button
                onClick={() => navigate('/bookings')}
                className="text-accent hover:text-accent-400 text-sm underline"
              >
                Go now
              </button>
            </motion.div>

            {/* Navigation */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 1.1 }}
              className="bg-dark-900 rounded-xl p-6"
            >
              <h3 className="text-xl font-bold text-white mb-4">Continue Exploring</h3>
              <div className="space-y-3">
                <button
                  onClick={() => navigate('/home')}
                  className="w-full btn btn-ghost flex items-center justify-center space-x-2"
                >
                  <Home className="w-4 h-4" />
                  <span>Back to Home</span>
                </button>
                
                <button
                  onClick={() => navigate('/movies')}
                  className="w-full btn btn-ghost flex items-center justify-center space-x-2"
                >
                  <Film className="w-4 h-4" />
                  <span>Browse More Movies</span>
                </button>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Success Message */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.3 }}
          className="text-center mt-12"
        >
          <h2 className="text-2xl font-bold text-white mb-4">
            🎬 Enjoy Your Movie Experience! 🍿
          </h2>
          <p className="text-gray-400">
            Thank you for choosing CinemaHub. Have a great time at the movies!
          </p>
        </motion.div>
      </div>
    </div>
  )
}

export default PaymentSuccess
