import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { 
  Star, Calendar, Clock, Users, Heart, Play, Share2, 
  Award, Globe, DollarSign, Film, ArrowLeft 
} from 'lucide-react'
import { useMovies } from '../contexts/MovieContext'
import { useAuth } from '../contexts/AuthContext'
import BookingModal from '../components/booking/BookingModal'
import { movieAPI } from '../services/api'

const MovieDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addToFavorites, removeFromFavorites, isFavorite } = useMovies()
  const { isAuthenticated } = useAuth()
  const [movie, setMovie] = useState(null)
  const [similarMovies, setSimilarMovies] = useState([])
  const [loading, setLoading] = useState(true)
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    fetchMovieDetails()
    fetchSimilarMovies()
  }, [id])

  const fetchMovieDetails = async () => {
    try {
      setLoading(true)
      const response = await movieAPI.getMovieById(id)
      setMovie(response.data.data)
    } catch (error) {
      console.error('Error fetching movie details:', error)
      navigate('/404')
    } finally {
      setLoading(false)
    }
  }

  const fetchSimilarMovies = async () => {
    try {
      // This would use the recommendation API
      // For now, we'll use a placeholder
      setSimilarMovies([])
    } catch (error) {
      console.error('Error fetching similar movies:', error)
    }
  }

  const handleFavoriteToggle = async () => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }

    if (isFavorite(movie._id)) {
      await removeFromFavorites(movie._id)
    } else {
      await addToFavorites(movie._id)
    }
  }

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: movie.title,
          text: `Check out ${movie.title} on CinemaHub!`,
          url: window.location.href,
        })
      } catch (error) {
        console.log('Error sharing:', error)
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href)
      // You could show a toast here
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center">
        <div className="loading-spinner w-12 h-12"></div>
      </div>
    )
  }

  if (!movie) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white mb-4">Movie not found</h2>
          <button onClick={() => navigate('/movies')} className="btn btn-primary">
            Back to Movies
          </button>
        </div>
      </div>
    )
  }

  const genreColors = {
    'Action': 'bg-red-600',
    'Comedy': 'bg-yellow-600',
    'Drama': 'bg-blue-600',
    'Horror': 'bg-purple-600',
    'Romance': 'bg-pink-600',
    'Thriller': 'bg-gray-600',
    'Sci-Fi': 'bg-green-600',
    'Animation': 'bg-orange-600',
  }

  return (
    <div className="min-h-screen bg-dark-950">
      {/* Hero Section */}
      <div className="relative h-screen">
        {/* Background */}
        <div className="absolute inset-0">
          <img
            src={movie.poster}
            alt={movie.title}
            className="w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-dark-950 via-dark-950/80 to-transparent"></div>
        </div>

        {/* Content */}
        <div className="relative z-10 h-full flex items-center">
          <div className="max-w-7xl mx-auto px-4 w-full">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              {/* Movie Poster */}
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
                className="flex justify-center lg:justify-start"
              >
                <img
                  src={movie.poster}
                  alt={movie.title}
                  className="w-80 h-auto rounded-2xl shadow-2xl"
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/300x450?text=No+Poster'
                  }}
                />
              </motion.div>

              {/* Movie Info */}
              <motion.div
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="text-center lg:text-left"
              >
                <button
                  onClick={() => navigate(-1)}
                  className="btn btn-ghost mb-6 flex items-center space-x-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>

                <h1 className="text-5xl font-bold text-white mb-4">{movie.title}</h1>
                
                <div className="flex items-center justify-center lg:justify-start space-x-6 mb-6">
                  {movie.rating && movie.rating !== 'N/A' && (
                    <div className="flex items-center space-x-2">
                      <Star className="w-6 h-6 text-yellow-400" />
                      <span className="text-xl font-semibold text-white">{movie.rating}/10</span>
                    </div>
                  )}
                  <div className="flex items-center space-x-2 text-gray-300">
                    <Calendar className="w-5 h-5" />
                    <span>{movie.year}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-gray-300">
                    <Clock className="w-5 h-5" />
                    <span>{movie.runtime}</span>
                  </div>
                </div>

                {/* Genres */}
                {movie.genre && (
                  <div className="flex flex-wrap gap-2 justify-center lg:justify-start mb-6">
                    {movie.genre.split(',').map((genre, index) => (
                      <span
                        key={index}
                        className={`px-3 py-1 rounded-full text-sm font-medium text-white ${
                          genreColors[genre.trim()] || 'bg-gray-600'
                        }`}
                      >
                        {genre.trim()}
                      </span>
                    ))}
                  </div>
                )}

                {/* Plot */}
                <p className="text-gray-300 text-lg leading-relaxed mb-8 max-w-2xl">
                  {movie.plot || 'No description available.'}
                </p>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                  <button
                    onClick={() => setIsBookingModalOpen(true)}
                    className="btn btn-primary text-lg px-8 py-4 flex items-center space-x-2"
                  >
                    <Play className="w-5 h-5" />
                    <span>Book Tickets</span>
                  </button>
                  
                  <button
                    onClick={handleFavoriteToggle}
                    className={`btn ${
                      isFavorite(movie._id) ? 'btn-danger' : 'btn-secondary'
                    } text-lg px-8 py-4 flex items-center space-x-2`}
                  >
                    <Heart className={`w-5 h-5 ${isFavorite(movie._id) ? 'fill-current' : ''}`} />
                    <span>{isFavorite(movie._id) ? 'Remove from Favorites' : 'Add to Favorites'}</span>
                  </button>
                  
                  <button
                    onClick={handleShare}
                    className="btn btn-ghost text-lg px-8 py-4 flex items-center space-x-2"
                  >
                    <Share2 className="w-5 h-5" />
                    <span>Share</span>
                  </button>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      {/* Details Section */}
      <div className="max-w-7xl mx-auto px-4 py-16">
        {/* Tabs */}
        <div className="flex space-x-1 bg-dark-800 rounded-lg p-1 mb-8">
          {[
            { key: 'overview', label: 'Overview' },
            { key: 'cast', label: 'Cast & Crew' },
            { key: 'details', label: 'Details' },
            { key: 'showtimes', label: 'Showtimes' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                activeTab === tab.key
                  ? 'bg-accent text-white'
                  : 'text-gray-400 hover:text-white hover:bg-dark-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                <h2 className="text-2xl font-bold text-white mb-4">Plot Summary</h2>
                <p className="text-gray-300 text-lg leading-relaxed mb-8">
                  {movie.plot || 'No detailed plot summary available.'}
                </p>

                {/* Key Features */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-dark-800 rounded-lg p-4 text-center">
                    <Film className="w-8 h-8 text-accent mx-auto mb-2" />
                    <h3 className="font-semibold text-white mb-1">Format</h3>
                    <p className="text-gray-400 text-sm">{movie.movieType || '2D'}</p>
                  </div>
                  <div className="bg-dark-800 rounded-lg p-4 text-center">
                    <Users className="w-8 h-8 text-accent mx-auto mb-2" />
                    <p className="text-gray-400 text-sm">All Ages</p>
                  </div>
                  <div className="bg-dark-800 rounded-lg p-4 text-center">
                    <Globe className="w-8 h-8 text-accent mx-auto mb-2" />
                    <h3 className="font-semibold text-white mb-1">Language</h3>
                    <p className="text-gray-400 text-sm">{movie.language || 'English'}</p>
                  </div>
                  <div className="bg-dark-800 rounded-lg p-4 text-center">
                    <DollarSign className="w-8 h-8 text-accent mx-auto mb-2" />
                    <h3 className="font-semibold text-white mb-1">From</h3>
                    <p className="text-accent font-bold">₹{movie.pricing?.basePrice || 12}</p>
                  </div>
                </div>
              </div>

              <div>
                <h2 className="text-2xl font-bold text-white mb-4">Movie Stats</h2>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Views</span>
                    <span className="text-white font-semibold">{movie.views || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Bookings</span>
                    <span className="text-white font-semibold">{movie.bookings || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Average Rating</span>
                    <span className="text-white font-semibold">{movie.averageRating || 'N/A'}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'cast' && (
            <div className="space-y-8">
              <div>
                <h2 className="text-2xl font-bold text-white mb-4">Director</h2>
                <div className="bg-dark-800 rounded-lg p-6">
                  <h3 className="text-xl font-semibold text-white">{movie.director}</h3>
                </div>
              </div>

              <div>
                <h2 className="text-2xl font-bold text-white mb-4">Cast</h2>
                <div className="bg-dark-800 rounded-lg p-6">
                  <p className="text-gray-300">{movie.actors}</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'details' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <h2 className="text-2xl font-bold text-white mb-4">Technical Details</h2>
                <div className="bg-dark-800 rounded-lg p-6 space-y-4">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Release Year</span>
                    <span className="text-white">{movie.year}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Runtime</span>
                    <span className="text-white">{movie.runtime}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Language</span>
                    <span className="text-white">{movie.language || 'English'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Country</span>
                    <span className="text-white">{movie.country || 'USA'}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h2 className="text-2xl font-bold text-white mb-4">Ratings & Awards</h2>
                <div className="bg-dark-800 rounded-lg p-6 space-y-4">
                  <div className="flex justify-between">
                    <span className="text-gray-400">IMDb Rating</span>
                    <span className="text-white">{movie.rating}/10</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Metascore</span>
                    <span className="text-white">{movie.metascore || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">IMDb Votes</span>
                    <span className="text-white">{movie.imdbVotes || 'N/A'}</span>
                  </div>
                  {movie.awards && movie.awards !== 'N/A' && (
                    <div>
                      <span className="text-gray-400 block mb-2">Awards</span>
                      <span className="text-white">{movie.awards}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'showtimes' && (
            <div>
              <h2 className="text-2xl font-bold text-white mb-6">Available Showtimes</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  { time: '09:00 AM', screen: 'Screen 1', price: 12 },
                  { time: '12:30 PM', screen: 'Screen 2', price: 15 },
                  { time: '03:45 PM', screen: 'Screen 1', price: 15 },
                  { time: '06:30 PM', screen: 'Screen 3', price: 18 },
                  { time: '09:15 PM', screen: 'Screen 2', price: 18 },
                  { time: '11:45 PM', screen: 'Screen 1', price: 20 },
                ].map((showtime, index) => (
                  <div key={index} className="bg-dark-800 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-lg font-semibold text-white">{showtime.time}</span>
                      <span className="text-accent font-bold">₹{showtime.price}</span>
                    </div>
                    <p className="text-gray-400 text-sm mb-3">{showtime.screen}</p>
                    <button
                      onClick={() => setIsBookingModalOpen(true)}
                      className="w-full btn btn-primary btn-sm"
                    >
                      Book Now
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* Booking Modal */}
      <BookingModal
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        movie={movie}
      />
    </div>
  )
}

export default MovieDetail
