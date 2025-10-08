import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    console.error('API Error:', error.response?.data || error.message)
    
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token')
      // Don't redirect during registration/login
      if (!window.location.pathname.includes('/login') && !window.location.pathname.includes('/register')) {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  logout: () => api.post('/auth/logout'),
  getProfile: () => api.get('/auth/me'),
  updateProfile: (userData) => api.put('/auth/me', userData),
  changePassword: (passwordData) => api.put('/auth/change-password', passwordData),
  refreshToken: () => api.post('/auth/refresh'),
  verifyToken: () => api.get('/auth/verify'),
}

// Movie API
export const movieAPI = {
  getMovies: (params) => api.get('/movies', { params }),
  searchMovies: (params) => api.get('/movies/search', { params }),
  getFeaturedMovies: (limit = 5) => api.get(`/movies/featured?limit=${limit}`),
  getTrendingMovies: (limit = 10) => api.get(`/movies/trending?limit=${limit}`),
  getMovieById: (id) => api.get(`/movies/${id}`),
  addMovie: (movieData) => api.post('/movies', movieData),
  updateMovie: (id, movieData) => api.put(`/movies/${id}`, movieData),
  deleteMovie: (id) => api.delete(`/movies/${id}`),
  getShowtimes: (id, date) => api.get(`/movies/${id}/showtimes?date=${date}`),
}

// User API
export const userAPI = {
  getFavorites: () => api.get('/users/favorites'),
  addToFavorites: (movieId) => api.post(`/users/favorites/${movieId}`),
  removeFromFavorites: (movieId) => api.delete(`/users/favorites/${movieId}`),
  checkFavorite: (movieId) => api.get(`/users/favorites/${movieId}/check`),
  getPreferences: () => api.get('/users/preferences'),
  updatePreferences: (preferences) => api.put('/users/preferences', preferences),
  getStats: () => api.get('/users/stats'),
  deactivateAccount: (password) => api.put('/users/deactivate', { password }),
  getUserProfile: (userId) => api.get(`/users/${userId}`),
}

// Booking API
export const bookingAPI = {
  createBooking: (bookingData) => api.post('/bookings', bookingData),
  getMyBookings: (params) => api.get('/bookings/my-bookings', { params }),
  getBookingById: (id) => api.get(`/bookings/${id}`),
  getBookingByReference: (reference) => api.get(`/bookings/reference/${reference}`),
  confirmBooking: (id, paymentData) => api.put(`/bookings/${id}/confirm`, paymentData),
  cancelBooking: (id, reason) => api.put(`/bookings/${id}/cancel`, { reason }),
  checkInBooking: (id) => api.put(`/bookings/${id}/checkin`),
  validateCoupon: (couponData) => api.post('/bookings/validate-coupon', couponData),
  getBookingStats: (params) => api.get('/bookings/admin/stats', { params }),
}

// Utility functions
export const handleApiError = (error) => {
  if (error.response) {
    // Server responded with error status
    return {
      message: error.response.data?.message || 'An error occurred',
      status: error.response.status,
      data: error.response.data,
    }
  } else if (error.request) {
    // Request was made but no response received
    return {
      message: 'Network error. Please check your connection.',
      status: 0,
    }
  } else {
    // Something else happened
    return {
      message: error.message || 'An unexpected error occurred',
      status: 0,
    }
  }
}

export const uploadFile = async (file, endpoint) => {
  const formData = new FormData()
  formData.append('file', file)
  
  return api.post(endpoint, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
}

// Health check
export const healthCheck = () => api.get('/health')

export default api
