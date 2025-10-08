import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Heart, Star, Calendar, Clock, Trash2 } from 'lucide-react'
import { useMovies } from '../contexts/MovieContext'
import { useAuth } from '../contexts/AuthContext'
import BookingModal from '../components/booking/BookingModal'
import { Link } from 'react-router-dom'

const Favorites = () => {
  const { favorites, fetchFavorites, removeFromFavorites, isLoading } = useMovies()
  const { isAuthenticated } = useAuth()
  const [selectedMovie, setSelectedMovie] = useState(null)
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false)

  useEffect(() => {
    if (isAuthenticated) {
      fetchFavorites()
    }
  }, [isAuthenticated, fetchFavorites])

  const handleRemoveFavorite = async (movieId) => {
    await removeFromFavorites(movieId)
  }

  const handleBookNow = (movie) => {
    setSelectedMovie(movie)
    setIsBookingModalOpen(true)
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

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center px-4">
        <div className="text-center">
          <Heart className="w-16 h-16 text-accent mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-4">Login Required</h2>
          <p className="text-gray-400 mb-6">Please login to view your favorite movies</p>
          <Link to="/login" className="btn btn-primary">
            Login Now
          </Link>
        </div>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center">
        <div className="loading-spinner w-12 h-12"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-dark-950 pt-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-4 flex items-center space-x-3">
            <Heart className="w-10 h-10 text-accent" />
            <span>My Favorites</span>
          </h1>
          <p className="text-gray-400 text-lg">
            Your personal collection of favorite movies
          </p>
        </div>

        {/* Favorites Grid */}
        {favorites.length > 0 ? (
          <>
            <div className="mb-6">
              <p className="text-gray-400">
                {favorites.length} movie{favorites.length !== 1 ? 's' : ''} in your favorites
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {favorites.map((movie, index) => (
                <motion.div
                  key={movie._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="movie-card group"
                >
                  <div className="relative overflow-hidden">
                    <img
                      src={movie.poster}
                      alt={movie.title}
                      className="w-full h-96 object-cover transition-transform duration-300 group-hover:scale-110"
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/300x450?text=No+Poster'
                      }}
                    />
                    
                    {/* Remove from favorites button */}
                    <button
                      onClick={() => handleRemoveFavorite(movie._id)}
                      className="absolute top-4 right-4 p-2 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors opacity-0 group-hover:opacity-100"
                      title="Remove from favorites"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    {/* Movie Type Badge */}
                    <div className="absolute top-4 left-4">
                      <span className="bg-accent text-white px-3 py-1 rounded-full text-sm font-medium">
                        {movie.movieType || '2D'}
                      </span>
                    </div>

                    {/* Rating Badge */}
                    {movie.rating && movie.rating !== 'N/A' && (
                      <div className="absolute bottom-4 left-4 bg-black bg-opacity-70 text-white px-2 py-1 rounded-lg flex items-center space-x-1">
                        <Star className="w-4 h-4 text-yellow-400" />
                        <span className="text-sm font-medium">{movie.rating}</span>
                      </div>
                    )}

                    {/* Hover Actions */}
                    <div className="absolute inset-0 bg-black bg-opacity-60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                      <div className="space-y-2">
                        <button
                          onClick={() => handleBookNow(movie)}
                          className="block w-full btn btn-primary"
                        >
                          Book Now
                        </button>
                        <Link
                          to={`/movies/${movie._id}`}
                          className="block w-full btn btn-secondary text-center"
                        >
                          View Details
                        </Link>
                      </div>
                    </div>
                  </div>

                  <div className="p-6">
                    <h3 className="text-xl font-bold text-white mb-2 line-clamp-2">
                      {movie.title}
                    </h3>
                    
                    <div className="flex items-center space-x-4 mb-3 text-sm text-gray-400">
                      <span className="flex items-center space-x-1">
                        <Calendar className="w-4 h-4" />
                        <span>{movie.year}</span>
                      </span>
                      {movie.runtime && (
                        <span className="flex items-center space-x-1">
                          <Clock className="w-4 h-4" />
                          <span>{movie.runtime}</span>
                        </span>
                      )}
                    </div>

                    {movie.genre && (
                      <div className="flex flex-wrap gap-2 mb-4">
                        {movie.genre.split(',').slice(0, 2).map((genre, idx) => (
                          <span
                            key={idx}
                            className={`px-2 py-1 rounded-full text-xs font-medium text-white ${
                              genreColors[genre.trim()] || 'bg-gray-600'
                            }`}
                          >
                            {genre.trim()}
                          </span>
                        ))}
                      </div>
                    )}

                    <p className="text-gray-400 text-sm line-clamp-3 mb-4">
                      {movie.plot || 'No description available.'}
                    </p>

                    <div className="flex items-center justify-between">
                      <span className="text-accent font-bold text-lg">
                        From ₹{movie.pricing?.basePrice || 12}
                      </span>
                      <button
                        onClick={() => handleBookNow(movie)}
                        className="btn btn-primary"
                      >
                        Book Tickets
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </>
        ) : (
          // Empty State
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-16"
          >
            <Heart className="w-24 h-24 text-gray-600 mx-auto mb-6" />
            <h2 className="text-3xl font-bold text-white mb-4">No Favorites Yet</h2>
            <p className="text-gray-400 text-lg mb-8 max-w-md mx-auto">
              Start building your personal movie collection by adding movies to your favorites
            </p>
            <Link to="/movies" className="btn btn-primary text-lg px-8 py-3">
              Discover Movies
            </Link>
          </motion.div>
        )}

        {/* Quick Actions */}
        {favorites.length > 0 && (
          <div className="mt-12 text-center">
            <Link to="/movies" className="btn btn-secondary mr-4">
              Discover More Movies
            </Link>
            <button
              onClick={() => {
                if (favorites.length > 0) {
                  const randomMovie = favorites[Math.floor(Math.random() * favorites.length)]
                  handleBookNow(randomMovie)
                }
              }}
              className="btn btn-primary"
            >
              Book Random Favorite
            </button>
          </div>
        )}
      </div>

      {/* Booking Modal */}
      <BookingModal
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        movie={selectedMovie}
      />
    </div>
  )
}

export default Favorites
