import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, X, Clock, Star, TrendingUp } from 'lucide-react'
import { useMovies } from '../../contexts/MovieContext'
import { useNavigate } from 'react-router-dom'

const AutocompleteSearch = ({ placeholder = "Search movies, actors, directors...", onSelect }) => {
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [recentSearches, setRecentSearches] = useState([])
  const [isOpen, setIsOpen] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(-1)
  const [isLoading, setIsLoading] = useState(false)
  
  const { searchMovies, searchResults } = useMovies()
  const navigate = useNavigate()
  const inputRef = useRef(null)
  const dropdownRef = useRef(null)

  // Popular search suggestions
  const popularSuggestions = [
    { type: 'genre', text: 'Action Movies', icon: '🎬' },
    { type: 'genre', text: 'Comedy Movies', icon: '😄' },
    { type: 'genre', text: 'Horror Movies', icon: '😱' },
    { type: 'genre', text: 'Romance Movies', icon: '💕' },
    { type: 'actor', text: 'Tom Cruise', icon: '⭐' },
    { type: 'actor', text: 'Leonardo DiCaprio', icon: '⭐' },
    { type: 'director', text: 'Christopher Nolan', icon: '🎭' },
    { type: 'movie', text: 'Avatar', icon: '🎥' },
    { type: 'movie', text: 'Avengers', icon: '🎥' },
    { type: 'movie', text: 'Spider-Man', icon: '🎥' },
  ]

  useEffect(() => {
    // Load recent searches from localStorage
    const recent = JSON.parse(localStorage.getItem('recentSearches') || '[]')
    setRecentSearches(recent)
  }, [])

  useEffect(() => {
    const delayedSearch = setTimeout(() => {
      if (query.trim().length > 1) {
        performSearch(query)
      } else {
        setSuggestions([])
        setIsLoading(false)
      }
    }, 300)

    return () => clearTimeout(delayedSearch)
  }, [query])

  const performSearch = async (searchQuery) => {
    setIsLoading(true)
    try {
      await searchMovies(searchQuery)
      
      // Create suggestions from search results and popular suggestions
      const movieSuggestions = searchResults.slice(0, 5).map(movie => ({
        type: 'movie',
        text: movie.title,
        subtitle: `${movie.year} • ${movie.genre?.split(',')[0]}`,
        data: movie,
        icon: '🎥'
      }))

      const filteredPopular = popularSuggestions.filter(suggestion =>
        suggestion.text.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 3)

      setSuggestions([...movieSuggestions, ...filteredPopular])
    } catch (error) {
      console.error('Search error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const value = e.target.value
    setQuery(value)
    setSelectedIndex(-1)
    setIsOpen(true)
  }

  const handleSuggestionClick = (suggestion) => {
    if (suggestion.type === 'movie' && suggestion.data) {
      // Navigate to movie detail
      navigate(`/movies/${suggestion.data._id || suggestion.data.imdbID}`)
    } else if (suggestion.type === 'genre') {
      // Navigate to movies with genre filter
      const genre = suggestion.text.replace(' Movies', '').toLowerCase()
      navigate(`/movies?genre=${genre}`)
    } else {
      // General search
      navigate(`/movies?search=${encodeURIComponent(suggestion.text)}`)
    }

    // Add to recent searches
    addToRecentSearches(suggestion.text)
    setQuery('')
    setIsOpen(false)
    
    if (onSelect) {
      onSelect(suggestion)
    }
  }

  const addToRecentSearches = (searchText) => {
    const newRecentSearches = [
      searchText,
      ...recentSearches.filter(item => item !== searchText)
    ].slice(0, 5)
    
    setRecentSearches(newRecentSearches)
    localStorage.setItem('recentSearches', JSON.stringify(newRecentSearches))
  }

  const handleKeyDown = (e) => {
    if (!isOpen) return

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setSelectedIndex(prev => 
          prev < suggestions.length - 1 ? prev + 1 : prev
        )
        break
      case 'ArrowUp':
        e.preventDefault()
        setSelectedIndex(prev => prev > 0 ? prev - 1 : -1)
        break
      case 'Enter':
        e.preventDefault()
        if (selectedIndex >= 0 && suggestions[selectedIndex]) {
          handleSuggestionClick(suggestions[selectedIndex])
        } else if (query.trim()) {
          navigate(`/movies?search=${encodeURIComponent(query)}`)
          addToRecentSearches(query)
          setQuery('')
          setIsOpen(false)
        }
        break
      case 'Escape':
        setIsOpen(false)
        setSelectedIndex(-1)
        break
    }
  }

  const clearSearch = () => {
    setQuery('')
    setSuggestions([])
    setIsOpen(false)
    inputRef.current?.focus()
  }

  const clearRecentSearches = () => {
    setRecentSearches([])
    localStorage.removeItem('recentSearches')
  }

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false)
        setSelectedIndex(-1)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className="relative w-full" ref={dropdownRef}>
      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsOpen(true)}
          placeholder={placeholder}
          className="w-full pl-12 pr-12 py-3 bg-dark-800 border border-dark-600 rounded-xl text-white placeholder-gray-400 focus:border-accent focus:outline-none transition-colors"
        />
        {query && (
          <button
            onClick={clearSearch}
            className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}
        {isLoading && (
          <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
            <div className="loading-spinner w-4 h-4"></div>
          </div>
        )}
      </div>

      {/* Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full left-0 right-0 mt-2 bg-dark-800 border border-dark-600 rounded-xl shadow-2xl z-50 max-h-96 overflow-y-auto"
          >
            {/* Recent Searches */}
            {!query && recentSearches.length > 0 && (
              <div className="p-4 border-b border-dark-700">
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
                <div className="space-y-1">
                  {recentSearches.map((search, index) => (
                    <button
                      key={index}
                      onClick={() => handleSuggestionClick({ type: 'search', text: search })}
                      className="flex items-center w-full p-2 text-left text-gray-300 hover:text-white hover:bg-dark-700 rounded-lg transition-colors"
                    >
                      <Clock className="w-4 h-4 mr-3 text-gray-500" />
                      <span>{search}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Search Suggestions */}
            {query && suggestions.length > 0 && (
              <div className="p-2">
                {suggestions.map((suggestion, index) => (
                  <button
                    key={index}
                    onClick={() => handleSuggestionClick(suggestion)}
                    className={`flex items-center w-full p-3 text-left rounded-lg transition-colors ${
                      selectedIndex === index
                        ? 'bg-accent text-white'
                        : 'text-gray-300 hover:text-white hover:bg-dark-700'
                    }`}
                  >
                    <span className="text-lg mr-3">{suggestion.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate">{suggestion.text}</div>
                      {suggestion.subtitle && (
                        <div className="text-sm opacity-75 truncate">{suggestion.subtitle}</div>
                      )}
                    </div>
                    {suggestion.type === 'movie' && suggestion.data?.rating && (
                      <div className="flex items-center space-x-1 ml-2">
                        <Star className="w-3 h-3 text-yellow-400" />
                        <span className="text-xs">{suggestion.data.rating}</span>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            )}

            {/* Popular Suggestions (when no query) */}
            {!query && recentSearches.length === 0 && (
              <div className="p-4">
                <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wide mb-3">
                  Popular Searches
                </h3>
                <div className="space-y-1">
                  {popularSuggestions.slice(0, 6).map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => handleSuggestionClick(suggestion)}
                      className="flex items-center w-full p-2 text-left text-gray-300 hover:text-white hover:bg-dark-700 rounded-lg transition-colors"
                    >
                      <span className="text-lg mr-3">{suggestion.icon}</span>
                      <span>{suggestion.text}</span>
                      <TrendingUp className="w-3 h-3 ml-auto text-gray-500" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* No Results */}
            {query && !isLoading && suggestions.length === 0 && (
              <div className="p-4 text-center text-gray-400">
                <Search className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>No results found for "{query}"</p>
                <p className="text-sm mt-1">Try different keywords or browse categories</p>
              </div>
            )}

            {/* Quick Actions */}
            {query && (
              <div className="border-t border-dark-700 p-2">
                <button
                  onClick={() => {
                    navigate(`/movies?search=${encodeURIComponent(query)}`)
                    addToRecentSearches(query)
                    setQuery('')
                    setIsOpen(false)
                  }}
                  className="w-full p-3 text-left text-accent hover:bg-dark-700 rounded-lg transition-colors"
                >
                  Search for "{query}" in all movies
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default AutocompleteSearch
