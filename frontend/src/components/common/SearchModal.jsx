import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, X, Clock, Star, Calendar } from 'lucide-react'
import { useMovies } from '../../contexts/MovieContext'
import { useNavigate } from 'react-router-dom'

const SearchModal = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('')
  const [recentSearches, setRecentSearches] = useState([])
  const { searchResults, searchLoading, searchMovies, clearSearch } = useMovies()
  const navigate = useNavigate()
  const inputRef = useRef(null)

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus()
      // Load recent searches from localStorage
      const recent = JSON.parse(localStorage.getItem('recentSearches') || '[]')
      setRecentSearches(recent)
    }
  }, [isOpen])

  useEffect(() => {
    const delayedSearch = setTimeout(() => {
      if (query.trim()) {
        searchMovies(query)
      } else {
        clearSearch()
      }
    }, 300)

    return () => clearTimeout(delayedSearch)
  }, [query, searchMovies, clearSearch])

  const handleMovieClick = (movie) => {
    // Add to recent searches
    const newRecentSearches = [
      movie.title,
      ...recentSearches.filter(item => item !== movie.title)
    ].slice(0, 5)
    
    setRecentSearches(newRecentSearches)
    localStorage.setItem('recentSearches', JSON.stringify(newRecentSearches))
    
    navigate(`/movies/${movie.imdbID || movie._id}`)
    onClose()
  }

  const handleRecentSearchClick = (searchTerm) => {
    setQuery(searchTerm)
    searchMovies(searchTerm)
  }

  const clearRecentSearches = () => {
    setRecentSearches([])
    localStorage.removeItem('recentSearches')
  }

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-start justify-center bg-black bg-opacity-75 p-4 pt-20">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="w-full max-w-2xl bg-dark-900 rounded-2xl shadow-2xl overflow-hidden"
        >
          {/* Search Input */}
          <div className="flex items-center p-4 border-b border-dark-700">
            <Search className="w-5 h-5 text-gray-400 mr-3" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for movies, series, actors..."
              className="flex-1 bg-transparent text-white placeholder-gray-400 outline-none text-lg"
            />
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <div className="max-h-96 overflow-y-auto">
            {!query && recentSearches.length > 0 && (
              <div className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wide">
                    Recent Searches
                  </h3>
                  <button
                    onClick={clearRecentSearches}
                    className="text-xs text-gray-500 hover:text-gray-400"
                  >
                    Clear
                  </button>
                </div>
                <div className="space-y-2">
                  {recentSearches.map((search, index) => (
                    <button
                      key={index}
                      onClick={() => handleRecentSearchClick(search)}
                      className="flex items-center w-full p-2 text-left text-gray-300 hover:text-white hover:bg-dark-800 rounded-lg transition-colors"
                    >
                      <Clock className="w-4 h-4 mr-3 text-gray-500" />
                      <span>{search}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {searchLoading && (
              <div className="flex items-center justify-center p-8">
                <div className="loading-spinner w-8 h-8"></div>
                <span className="ml-3 text-gray-400">Searching...</span>
              </div>
            )}

            {query && !searchLoading && searchResults.length === 0 && (
              <div className="text-center p-8 text-gray-400">
                <Search className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No movies found for "{query}"</p>
                <p className="text-sm mt-1">Try different keywords or check spelling</p>
              </div>
            )}

            {searchResults.length > 0 && (
              <div className="p-4">
                <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wide mb-3">
                  Search Results
                </h3>
                <div className="space-y-3">
                  {searchResults.slice(0, 8).map((movie) => (
                    <motion.button
                      key={movie.imdbID || movie._id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      onClick={() => handleMovieClick(movie)}
                      className="flex items-center w-full p-3 text-left hover:bg-dark-800 rounded-lg transition-colors group"
                    >
                      <img
                        src={movie.poster}
                        alt={movie.title}
                        className="w-12 h-16 object-cover rounded-lg mr-4"
                        onError={(e) => {
                          e.target.src = 'https://via.placeholder.com/300x450?text=No+Poster'
                        }}
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-white group-hover:text-accent transition-colors truncate">
                          {movie.title}
                        </h4>
                        <div className="flex items-center space-x-3 mt-1">
                          <span className="text-sm text-gray-400">{movie.year}</span>
                          {movie.genre && (
                            <span className="text-sm text-gray-500">{movie.genre.split(',')[0]}</span>
                          )}
                          {movie.rating && movie.rating !== 'N/A' && (
                            <div className="flex items-center space-x-1">
                              <Star className="w-3 h-3 text-yellow-400" />
                              <span className="text-sm text-gray-400">{movie.rating}</span>
                            </div>
                          )}
                        </div>
                        {movie.plot && (
                          <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                            {movie.plot}
                          </p>
                        )}
                      </div>
                    </motion.button>
                  ))}
                </div>
                
                {searchResults.length > 8 && (
                  <div className="text-center mt-4">
                    <button
                      onClick={() => {
                        navigate(`/movies?search=${encodeURIComponent(query)}`)
                        onClose()
                      }}
                      className="text-accent hover:text-accent-400 text-sm font-medium"
                    >
                      View all {searchResults.length} results
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Quick Actions */}
          {!query && (
            <div className="border-t border-dark-700 p-4">
              <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wide mb-3">
                Quick Actions
              </h3>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    navigate('/movies?genre=action')
                    onClose()
                  }}
                  className="p-3 bg-dark-800 hover:bg-dark-700 rounded-lg text-left transition-colors"
                >
                  <span className="text-white font-medium">Action Movies</span>
                  <p className="text-xs text-gray-400 mt-1">Browse action films</p>
                </button>
                <button
                  onClick={() => {
                    navigate('/movies?featured=true')
                    onClose()
                  }}
                  className="p-3 bg-dark-800 hover:bg-dark-700 rounded-lg text-left transition-colors"
                >
                  <span className="text-white font-medium">Featured</span>
                  <p className="text-xs text-gray-400 mt-1">Editor's picks</p>
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  )
}

export default SearchModal
