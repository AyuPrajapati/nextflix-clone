import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Filter, Grid, List, Star, Calendar, Clock, Search } from 'lucide-react'
import { useMovies } from '../contexts/MovieContext'
import { useSearchParams } from 'react-router-dom'
import BookingModal from '../components/booking/BookingModal'

const Movies = () => {
  const {
    movies,
    isLoading,
    pagination,
    filters,
    fetchMovies,
    setFilters,
    resetFilters,
  } = useMovies()

  const [searchParams, setSearchParams] = useSearchParams()
  const [viewMode, setViewMode] = useState('grid')
  const [showFilters, setShowFilters] = useState(false)
  const [selectedMovie, setSelectedMovie] = useState(null)
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false)

  const genres = [
    'Action', 'Comedy', 'Drama', 'Horror', 'Romance', 
    'Thriller', 'Sci-Fi', 'Animation', 'Adventure', 'Crime'
  ]

  const movieTypes = ['2D', '3D', '4D', 'IMAX', 'DOLBY']
  const movieFormats = ['Standard', 'Premium', 'VIP', 'Recliner']

  useEffect(() => {
    // Initialize filters from URL params
    const initialFilters = {
      search: searchParams.get('search') || '',
      genre: searchParams.get('genre') || '',
      year: searchParams.get('year') || '',
      rating: searchParams.get('rating') || '',
      movieType: searchParams.get('movieType') || '',
      movieFormat: searchParams.get('movieFormat') || '',
      sortBy: searchParams.get('sortBy') || 'createdAt',
      sortOrder: searchParams.get('sortOrder') || 'desc',
    }

    setFilters(initialFilters)
    fetchMovies(1, initialFilters)
  }, [searchParams, setFilters, fetchMovies])

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value }
    setFilters(newFilters)

    // Update URL params
    const newSearchParams = new URLSearchParams(searchParams)
    if (value) {
      newSearchParams.set(key, value)
    } else {
      newSearchParams.delete(key)
    }
    setSearchParams(newSearchParams)

    fetchMovies(1, newFilters)
  }

  const handlePageChange = (page) => {
    fetchMovies(page, filters)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleBookNow = (movie) => {
    setSelectedMovie(movie)
    setIsBookingModalOpen(true)
  }

  const clearAllFilters = () => {
    resetFilters()
    setSearchParams({})
    fetchMovies(1, {})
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
    'Adventure': 'bg-indigo-600',
    'Crime': 'bg-red-800',
  }

  return (
    <div className="min-h-screen bg-dark-950 pt-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">Movies & Series</h1>
          <p className="text-gray-400 text-lg">
            Discover your next favorite movie from our extensive collection
          </p>
        </div>

        {/* Search and Filters */}
        <div className="bg-dark-900 rounded-xl p-6 mb-8">
          {/* Search Bar */}
          <div className="flex flex-col lg:flex-row gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                placeholder="Search movies, actors, directors..."
                className="w-full pl-10 pr-4 py-3 bg-dark-800 border border-dark-600 rounded-lg text-white placeholder-gray-400 focus:border-accent focus:outline-none"
              />
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`btn ${showFilters ? 'btn-primary' : 'btn-secondary'} flex items-center space-x-2`}
              >
                <Filter className="w-4 h-4" />
                <span>Filters</span>
              </button>
              
              <div className="flex bg-dark-800 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded ${viewMode === 'grid' ? 'bg-accent text-white' : 'text-gray-400 hover:text-white'}`}
                >
                  <Grid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded ${viewMode === 'list' ? 'bg-accent text-white' : 'text-gray-400 hover:text-white'}`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Advanced Filters */}
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-6 border-t border-dark-700"
            >
              {/* Genre Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Genre</label>
                <select
                  value={filters.genre}
                  onChange={(e) => handleFilterChange('genre', e.target.value)}
                  className="w-full p-2 bg-dark-800 border border-dark-600 rounded-lg text-white"
                >
                  <option value="">All Genres</option>
                  {genres.map(genre => (
                    <option key={genre} value={genre.toLowerCase()}>{genre}</option>
                  ))}
                </select>
              </div>

              {/* Year Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Year</label>
                <select
                  value={filters.year}
                  onChange={(e) => handleFilterChange('year', e.target.value)}
                  className="w-full p-2 bg-dark-800 border border-dark-600 rounded-lg text-white"
                >
                  <option value="">All Years</option>
                  {Array.from({ length: 30 }, (_, i) => new Date().getFullYear() - i).map(year => (
                    <option key={year} value={year}>{year}</option>
                  ))}
                </select>
              </div>

              {/* Movie Type Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Movie Type</label>
                <select
                  value={filters.movieType}
                  onChange={(e) => handleFilterChange('movieType', e.target.value)}
                  className="w-full p-2 bg-dark-800 border border-dark-600 rounded-lg text-white"
                >
                  <option value="">All Types</option>
                  {movieTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              {/* Sort By */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Sort By</label>
                <select
                  value={filters.sortBy}
                  onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                  className="w-full p-2 bg-dark-800 border border-dark-600 rounded-lg text-white"
                >
                  <option value="createdAt">Latest</option>
                  <option value="title">Title</option>
                  <option value="year">Year</option>
                  <option value="rating">Rating</option>
                  <option value="views">Most Viewed</option>
                  <option value="bookings">Most Booked</option>
                </select>
              </div>

              {/* Clear Filters */}
              <div className="md:col-span-2 lg:col-span-4 flex justify-end">
                <button
                  onClick={clearAllFilters}
                  className="btn btn-ghost text-sm"
                >
                  Clear All Filters
                </button>
              </div>
            </motion.div>
          )}
        </div>

        {/* Results Count */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-gray-400">
            {pagination.total > 0 ? (
              <>Showing {((pagination.current - 1) * 20) + 1}-{Math.min(pagination.current * 20, pagination.total)} of {pagination.total} movies</>
            ) : (
              'No movies found'
            )}
          </p>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-16">
            <div className="loading-spinner w-12 h-12"></div>
          </div>
        )}

        {/* Movies Grid/List */}
        {!isLoading && movies.length > 0 && (
          <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6' : 'space-y-6'}>
            {movies.map((movie, index) => (
              <motion.div
                key={movie._id || movie.imdbID}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className={viewMode === 'grid' ? 'movie-card group' : 'bg-dark-900 rounded-xl overflow-hidden flex'}
              >
                {viewMode === 'grid' ? (
                  // Grid View
                  <>
                    <div className="relative overflow-hidden">
                      <img
                        src={movie.poster}
                        alt={movie.title}
                        className="w-full h-96 object-cover transition-transform duration-300 group-hover:scale-110"
                        onError={(e) => {
                          e.target.src = 'https://via.placeholder.com/300x450?text=No+Poster'
                        }}
                      />
                      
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
                      <div className="absolute inset-0 bg-black bg-opacity-60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                        <button
                          onClick={() => handleBookNow(movie)}
                          className="btn btn-primary"
                        >
                          Book Now
                        </button>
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
                  </>
                ) : (
                  // List View
                  <>
                    <img
                      src={movie.poster}
                      alt={movie.title}
                      className="w-32 h-48 object-cover"
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/300x450?text=No+Poster'
                      }}
                    />
                    <div className="flex-1 p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-xl font-bold text-white mb-2">{movie.title}</h3>
                          <div className="flex items-center space-x-4 text-sm text-gray-400 mb-2">
                            <span>{movie.year}</span>
                            {movie.runtime && <span>{movie.runtime}</span>}
                            <span className="bg-accent text-white px-2 py-1 rounded text-xs">
                              {movie.movieType || '2D'}
                            </span>
                          </div>
                          {movie.rating && movie.rating !== 'N/A' && (
                            <div className="flex items-center space-x-1 mb-2">
                              <Star className="w-4 h-4 text-yellow-400" />
                              <span className="text-white font-medium">{movie.rating}/10</span>
                            </div>
                          )}
                        </div>
                        <div className="text-right">
                          <div className="text-accent font-bold text-xl mb-2">
                            From ₹{movie.pricing?.basePrice || 12}
                          </div>
                          <button
                            onClick={() => handleBookNow(movie)}
                            className="btn btn-primary"
                          >
                            Book Now
                          </button>
                        </div>
                      </div>
                      
                      {movie.genre && (
                        <div className="flex flex-wrap gap-2 mb-3">
                          {movie.genre.split(',').slice(0, 3).map((genre, idx) => (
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
                      
                      <p className="text-gray-400 text-sm line-clamp-3">
                        {movie.plot || 'No description available.'}
                      </p>
                    </div>
                  </>
                )}
              </motion.div>
            ))}
          </div>
        )}

        {/* No Results */}
        {!isLoading && movies.length === 0 && (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">🎬</div>
            <h3 className="text-2xl font-bold text-white mb-2">No movies found</h3>
            <p className="text-gray-400 mb-6">Try adjusting your search or filters</p>
            <button
              onClick={clearAllFilters}
              className="btn btn-primary"
            >
              Clear Filters
            </button>
          </div>
        )}

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex items-center justify-center space-x-2 mt-12 mb-8">
            <button
              onClick={() => handlePageChange(pagination.current - 1)}
              disabled={!pagination.hasPrev}
              className="btn btn-secondary disabled:opacity-50"
            >
              Previous
            </button>
            
            {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
              const page = Math.max(1, pagination.current - 2) + i
              if (page > pagination.pages) return null
              
              return (
                <button
                  key={page}
                  onClick={() => handlePageChange(page)}
                  className={`px-4 py-2 rounded-lg ${
                    page === pagination.current
                      ? 'bg-accent text-white'
                      : 'bg-dark-800 text-gray-300 hover:bg-dark-700'
                  }`}
                >
                  {page}
                </button>
              )
            })}
            
            <button
              onClick={() => handlePageChange(pagination.current + 1)}
              disabled={!pagination.hasNext}
              className="btn btn-secondary disabled:opacity-50"
            >
              Next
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

export default Movies
