import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Play, Star, Calendar, Clock, TrendingUp, Award, Search } from 'lucide-react'
import { useMovies } from '../contexts/MovieContext'
import { useNavigate } from 'react-router-dom'
import BookingModal from '../components/booking/BookingModal'
import AutocompleteSearch from '../components/common/AutocompleteSearch'

const Home = () => {
  const { 
    featuredMovies, 
    trendingMovies, 
    fetchFeaturedMovies, 
    fetchTrendingMovies,
    isLoading 
  } = useMovies()
  const navigate = useNavigate()
  const [selectedMovie, setSelectedMovie] = useState(null)
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false)

  useEffect(() => {
    fetchFeaturedMovies()
    fetchTrendingMovies()
  }, [fetchFeaturedMovies, fetchTrendingMovies])

  const handleBookNow = (movie) => {
    setSelectedMovie(movie)
    setIsBookingModalOpen(true)
  }

  const handleMovieClick = (movie) => {
    navigate(`/movies/${movie._id || movie.imdbID}`)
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

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="loading-spinner w-12 h-12"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-dark-950">
      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 gradient-bg"></div>
        <div className="absolute inset-0 bg-black bg-opacity-40"></div>
        
        <div className="relative z-10 text-center max-w-4xl mx-auto px-4">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-5xl md:text-7xl font-bold text-white mb-6 text-shadow-lg"
          >
            Welcome to <span className="text-gradient">CinemaHub</span>
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-xl md:text-2xl text-gray-200 mb-8 text-shadow"
          >
            Discover amazing movies, book tickets, and enjoy the ultimate cinema experience
          </motion.p>

          {/* Search Bar */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="max-w-2xl mx-auto mb-8"
          >
            <AutocompleteSearch 
              placeholder="Search for movies, actors, directors..."
            />
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <button
              onClick={() => navigate('/movies')}
              className="btn btn-primary text-lg px-8 py-4"
            >
              <Play className="w-5 h-5 mr-2" />
              Explore Movies
            </button>
            <button
              onClick={() => navigate('/movies?featured=true')}
              className="btn btn-secondary text-lg px-8 py-4"
            >
              <Award className="w-5 h-5 mr-2" />
              Featured Films
            </button>
          </motion.div>
        </div>

        {/* Floating Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 bg-white rounded-full opacity-20"
              animate={{
                y: [-20, -100],
                opacity: [0, 1, 0],
              }}
              transition={{
                duration: Math.random() * 3 + 2,
                repeat: Infinity,
                delay: Math.random() * 2,
              }}
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
              }}
            />
          ))}
        </div>
      </section>

      {/* Featured Movies */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl font-bold text-white mb-4">Featured Movies</h2>
            <p className="text-gray-400 text-lg">Handpicked selections just for you</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredMovies.slice(0, 6).map((movie, index) => (
              <motion.div
                key={movie._id || movie.imdbID}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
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
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  
                  {/* Movie Type Badge */}
                  <div className="absolute top-4 left-4">
                    <span className="bg-accent text-white px-3 py-1 rounded-full text-sm font-medium">
                      {movie.movieType || '2D'}
                    </span>
                  </div>

                  {/* Rating Badge */}
                  {movie.rating && movie.rating !== 'N/A' && (
                    <div className="absolute top-4 right-4 bg-black bg-opacity-70 text-white px-2 py-1 rounded-lg flex items-center space-x-1">
                      <Star className="w-4 h-4 text-yellow-400" />
                      <span className="text-sm font-medium">{movie.rating}</span>
                    </div>
                  )}

                  {/* Hover Actions */}
                  <div className="absolute bottom-4 left-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleMovieClick(movie)}
                        className="flex-1 btn btn-secondary text-sm"
                      >
                        View Details
                      </button>
                      <button
                        onClick={() => handleBookNow(movie)}
                        className="flex-1 btn btn-primary text-sm"
                      >
                        Book Now
                      </button>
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

          <div className="text-center mt-12">
            <button
              onClick={() => navigate('/movies?featured=true')}
              className="btn btn-secondary text-lg px-8 py-3"
            >
              View All Featured Movies
            </button>
          </div>
        </div>
      </section>

      {/* Trending Movies */}
      <section className="py-16 px-4 bg-dark-900">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl font-bold text-white mb-4 flex items-center justify-center space-x-3">
              <TrendingUp className="w-8 h-8 text-accent" />
              <span>Trending Now</span>
            </h2>
            <p className="text-gray-400 text-lg">Most popular movies this week</p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {trendingMovies.slice(0, 10).map((movie, index) => (
              <motion.div
                key={movie._id || movie.imdbID}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
                className="relative group cursor-pointer"
                onClick={() => handleMovieClick(movie)}
              >
                <div className="relative overflow-hidden rounded-xl">
                  <img
                    src={movie.poster}
                    alt={movie.title}
                    className="w-full h-80 object-cover transition-transform duration-300 group-hover:scale-110"
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/300x450?text=No+Poster'
                    }}
                  />
                  
                  {/* Trending Badge */}
                  <div className="absolute top-2 left-2 bg-accent text-white px-2 py-1 rounded-lg text-xs font-bold">
                    #{index + 1}
                  </div>

                  {/* Hover Overlay */}
                  <div className="absolute inset-0 bg-black bg-opacity-60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleBookNow(movie)
                      }}
                      className="btn btn-primary"
                    >
                      Book Now
                    </button>
                  </div>
                </div>

                <div className="mt-3">
                  <h4 className="text-white font-medium line-clamp-2 text-sm">
                    {movie.title}
                  </h4>
                  <p className="text-gray-400 text-xs mt-1">{movie.year}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl font-bold text-white mb-4">Why Choose CinemaHub?</h2>
            <p className="text-gray-400 text-lg">Experience cinema like never before</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: '🎬',
                title: 'Multiple Formats',
                description: '2D, 3D, 4D, IMAX & Dolby Atmos experiences'
              },
              {
                icon: '💺',
                title: 'Premium Seating',
                description: 'Standard, Premium, VIP & Recliner options'
              },
              {
                icon: '💳',
                title: 'Easy Payments',
                description: 'Multiple payment methods with secure checkout'
              },
              {
                icon: '🎫',
                title: 'Instant Booking',
                description: 'Quick booking with instant confirmation'
              }
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="text-center p-6 bg-dark-800 rounded-xl hover:bg-dark-700 transition-colors"
              >
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-bold text-white mb-2">{feature.title}</h3>
                <p className="text-gray-400">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Booking Modal */}
      <BookingModal
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        movie={selectedMovie}
      />
    </div>
  )
}

export default Home
