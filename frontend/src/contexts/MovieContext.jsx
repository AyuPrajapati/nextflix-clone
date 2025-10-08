import { createContext, useContext, useReducer } from 'react'
import { movieAPI } from '../services/api'
import toast from 'react-hot-toast'

const MovieContext = createContext()

const initialState = {
  movies: [],
  featuredMovies: [],
  trendingMovies: [],
  searchResults: [],
  currentMovie: null,
  favorites: [],
  isLoading: false,
  searchLoading: false,
  pagination: {
    current: 1,
    pages: 1,
    total: 0,
    hasNext: false,
    hasPrev: false,
  },
  filters: {
    search: '',
    genre: '',
    year: '',
    rating: '',
    sortBy: 'createdAt',
    sortOrder: 'desc',
  },
}

const movieReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      }
    case 'SET_SEARCH_LOADING':
      return {
        ...state,
        searchLoading: action.payload,
      }
    case 'SET_MOVIES':
      return {
        ...state,
        movies: action.payload.movies,
        pagination: action.payload.pagination,
        isLoading: false,
      }
    case 'SET_FEATURED_MOVIES':
      return {
        ...state,
        featuredMovies: action.payload,
      }
    case 'SET_TRENDING_MOVIES':
      return {
        ...state,
        trendingMovies: action.payload,
      }
    case 'SET_SEARCH_RESULTS':
      return {
        ...state,
        searchResults: action.payload,
        searchLoading: false,
      }
    case 'SET_CURRENT_MOVIE':
      return {
        ...state,
        currentMovie: action.payload,
      }
    case 'SET_FAVORITES':
      return {
        ...state,
        favorites: action.payload,
      }
    case 'ADD_TO_FAVORITES':
      return {
        ...state,
        favorites: [...state.favorites, action.payload],
      }
    case 'REMOVE_FROM_FAVORITES':
      return {
        ...state,
        favorites: state.favorites.filter(movie => movie._id !== action.payload),
      }
    case 'SET_FILTERS':
      return {
        ...state,
        filters: { ...state.filters, ...action.payload },
      }
    case 'RESET_FILTERS':
      return {
        ...state,
        filters: initialState.filters,
      }
    case 'CLEAR_SEARCH':
      return {
        ...state,
        searchResults: [],
        searchLoading: false,
      }
    default:
      return state
  }
}

export const MovieProvider = ({ children }) => {
  const [state, dispatch] = useReducer(movieReducer, initialState)

  const setLoading = (loading) => {
    dispatch({ type: 'SET_LOADING', payload: loading })
  }

  const setSearchLoading = (loading) => {
    dispatch({ type: 'SET_SEARCH_LOADING', payload: loading })
  }

  const fetchMovies = async (page = 1, filters = {}) => {
    try {
      setLoading(true)
      
      const params = {
        page,
        limit: 20,
        ...state.filters,
        ...filters,
      }

      const response = await movieAPI.getMovies(params)
      
      dispatch({
        type: 'SET_MOVIES',
        payload: response.data.data,
      })
    } catch (error) {
      console.error('Error fetching movies:', error)
      toast.error('Failed to fetch movies')
      setLoading(false)
    }
  }

  const searchMovies = async (query) => {
    if (!query.trim()) {
      dispatch({ type: 'CLEAR_SEARCH' })
      return
    }

    try {
      setSearchLoading(true)
      
      const response = await movieAPI.searchMovies({ q: query })
      
      dispatch({
        type: 'SET_SEARCH_RESULTS',
        payload: response.data.data.movies,
      })
    } catch (error) {
      console.error('Error searching movies:', error)
      toast.error('Failed to search movies')
      setSearchLoading(false)
    }
  }

  const fetchFeaturedMovies = async () => {
    try {
      const response = await movieAPI.getFeaturedMovies()
      
      dispatch({
        type: 'SET_FEATURED_MOVIES',
        payload: response.data.data,
      })
    } catch (error) {
      console.error('Error fetching featured movies:', error)
    }
  }

  const fetchTrendingMovies = async () => {
    try {
      const response = await movieAPI.getTrendingMovies()
      
      dispatch({
        type: 'SET_TRENDING_MOVIES',
        payload: response.data.data,
      })
    } catch (error) {
      console.error('Error fetching trending movies:', error)
    }
  }

  const fetchMovieById = async (id) => {
    try {
      setLoading(true)
      
      const response = await movieAPI.getMovieById(id)
      
      dispatch({
        type: 'SET_CURRENT_MOVIE',
        payload: response.data.data,
      })
      
      setLoading(false)
    } catch (error) {
      console.error('Error fetching movie:', error)
      toast.error('Failed to fetch movie details')
      setLoading(false)
    }
  }

  const fetchFavorites = async () => {
    try {
      const response = await movieAPI.getFavorites()
      
      dispatch({
        type: 'SET_FAVORITES',
        payload: response.data.data,
      })
    } catch (error) {
      console.error('Error fetching favorites:', error)
    }
  }

  const addToFavorites = async (movieId) => {
    try {
      const response = await movieAPI.addToFavorites(movieId)
      
      dispatch({
        type: 'ADD_TO_FAVORITES',
        payload: response.data.data.movie,
      })
      
      toast.success('Added to favorites!')
    } catch (error) {
      console.error('Error adding to favorites:', error)
      toast.error('Failed to add to favorites')
    }
  }

  const removeFromFavorites = async (movieId) => {
    try {
      await movieAPI.removeFromFavorites(movieId)
      
      dispatch({
        type: 'REMOVE_FROM_FAVORITES',
        payload: movieId,
      })
      
      toast.success('Removed from favorites!')
    } catch (error) {
      console.error('Error removing from favorites:', error)
      toast.error('Failed to remove from favorites')
    }
  }

  const isFavorite = (movieId) => {
    return state.favorites.some(movie => movie._id === movieId)
  }

  const setFilters = (filters) => {
    dispatch({ type: 'SET_FILTERS', payload: filters })
  }

  const resetFilters = () => {
    dispatch({ type: 'RESET_FILTERS' })
  }

  const clearSearch = () => {
    dispatch({ type: 'CLEAR_SEARCH' })
  }

  const value = {
    ...state,
    fetchMovies,
    searchMovies,
    fetchFeaturedMovies,
    fetchTrendingMovies,
    fetchMovieById,
    fetchFavorites,
    addToFavorites,
    removeFromFavorites,
    isFavorite,
    setFilters,
    resetFilters,
    clearSearch,
  }

  return (
    <MovieContext.Provider value={value}>
      {children}
    </MovieContext.Provider>
  )
}

export const useMovies = () => {
  const context = useContext(MovieContext)
  if (!context) {
    throw new Error('useMovies must be used within a MovieProvider')
  }
  return context
}

export default MovieContext
