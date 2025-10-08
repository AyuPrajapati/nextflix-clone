import mongoose from 'mongoose';

const showtimeSchema = new mongoose.Schema({
  time: {
    type: String,
    required: true,
  },
  availableSeats: {
    type: Number,
    default: 100,
    min: 0,
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  screen: {
    type: String,
    default: 'Screen 1',
  },
});

const movieSchema = new mongoose.Schema({
  imdbID: {
    type: String,
    required: true,
    unique: true,
  },
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
  },
  year: {
    type: String,
    required: true,
  },
  genre: {
    type: String,
    required: true,
  },
  director: {
    type: String,
    required: true,
  },
  actors: {
    type: String,
    required: true,
  },
  plot: {
    type: String,
    required: true,
  },
  poster: {
    type: String,
    required: true,
  },
  rating: {
    type: String,
    default: 'N/A',
  },
  runtime: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: ['movie', 'series'],
    default: 'movie',
  },
  language: {
    type: String,
    default: 'English',
  },
  country: {
    type: String,
    default: 'USA',
  },
  awards: {
    type: String,
    default: 'N/A',
  },
  metascore: {
    type: String,
    default: 'N/A',
  },
  imdbRating: {
    type: String,
    default: 'N/A',
  },
  imdbVotes: {
    type: String,
    default: 'N/A',
  },
  boxOffice: {
    type: String,
    default: 'N/A',
  },
  production: {
    type: String,
    default: 'N/A',
  },
  website: {
    type: String,
    default: 'N/A',
  },
  // Cinema-specific fields
  isNowPlaying: {
    type: Boolean,
    default: true,
  },
  movieType: {
    type: String,
    enum: ['2D', '3D', '4D', 'IMAX', 'DOLBY'],
    default: '2D',
  },
  movieFormat: {
    type: String,
    enum: ['Standard', 'Premium', 'VIP', 'Recliner'],
    default: 'Standard',
  },
  showtimes: [showtimeSchema],
  resolutions: [{
    quality: {
      type: String,
      enum: ['720p', '1080p', '4K'],
      required: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
  }],
  pricing: {
    basePrice: {
      type: Number,
      default: 12,
      min: 0,
    },
    typeMultiplier: {
      '2D': { type: Number, default: 1.0 },
      '3D': { type: Number, default: 1.5 },
      '4D': { type: Number, default: 2.0 },
      'IMAX': { type: Number, default: 1.8 },
      'DOLBY': { type: Number, default: 1.6 },
    },
    formatMultiplier: {
      'Standard': { type: Number, default: 1.0 },
      'Premium': { type: Number, default: 1.3 },
      'VIP': { type: Number, default: 1.8 },
      'Recliner': { type: Number, default: 2.2 },
    },
    timeMultiplier: {
      'morning': { type: Number, default: 0.8 },
      'afternoon': { type: Number, default: 1.0 },
      'evening': { type: Number, default: 1.2 },
      'night': { type: Number, default: 1.4 },
    },
  },
  // User engagement
  views: {
    type: Number,
    default: 0,
  },
  bookings: {
    type: Number,
    default: 0,
  },
  averageRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 10,
  },
  totalRatings: {
    type: Number,
    default: 0,
  },
  // Admin fields
  featured: {
    type: Boolean,
    default: false,
  },
  trending: {
    type: Boolean,
    default: false,
  },
  comingSoon: {
    type: Boolean,
    default: false,
  },
  releaseDate: {
    type: Date,
  },
}, {
  timestamps: true,
});

// Indexes for better query performance
movieSchema.index({ imdbID: 1 });
movieSchema.index({ title: 'text', genre: 'text', director: 'text', actors: 'text' });
movieSchema.index({ genre: 1 });
movieSchema.index({ year: -1 });
movieSchema.index({ rating: -1 });
movieSchema.index({ isNowPlaying: 1 });
movieSchema.index({ featured: 1 });
movieSchema.index({ trending: 1 });
movieSchema.index({ createdAt: -1 });

// Virtual for formatted rating
movieSchema.virtual('formattedRating').get(function() {
  return this.rating !== 'N/A' ? parseFloat(this.rating) : 0;
});

// Method to increment views
movieSchema.methods.incrementViews = function() {
  this.views += 1;
  return this.save();
};

// Method to increment bookings
movieSchema.methods.incrementBookings = function() {
  this.bookings += 1;
  return this.save();
};

// Method to add/update user rating
movieSchema.methods.updateRating = function(newRating) {
  const totalScore = this.averageRating * this.totalRatings;
  this.totalRatings += 1;
  this.averageRating = (totalScore + newRating) / this.totalRatings;
  return this.save();
};

// Method to get available showtimes
movieSchema.methods.getAvailableShowtimes = function() {
  return this.showtimes.filter(showtime => showtime.availableSeats > 0);
};

// Method to book seats for a showtime
movieSchema.methods.bookSeats = function(showtimeId, seatsCount) {
  const showtime = this.showtimes.id(showtimeId);
  if (!showtime) {
    throw new Error('Showtime not found');
  }
  
  if (showtime.availableSeats < seatsCount) {
    throw new Error('Not enough seats available');
  }
  
  showtime.availableSeats -= seatsCount;
  return this.save();
};

// Static method to search movies
movieSchema.statics.searchMovies = function(query, options = {}) {
  const {
    genre,
    year,
    rating,
    limit = 20,
    skip = 0,
    sortBy = 'createdAt',
    sortOrder = -1,
  } = options;

  const searchQuery = {};

  // Text search
  if (query) {
    searchQuery.$text = { $search: query };
  }

  // Genre filter
  if (genre && genre !== 'all') {
    searchQuery.genre = new RegExp(genre, 'i');
  }

  // Year filter
  if (year) {
    searchQuery.year = year;
  }

  // Rating filter
  if (rating) {
    searchQuery.rating = { $gte: rating };
  }

  // Only show currently playing movies by default
  searchQuery.isNowPlaying = true;

  return this.find(searchQuery)
    .sort({ [sortBy]: sortOrder })
    .limit(limit)
    .skip(skip)
    .exec();
};

// Static method to get trending movies
movieSchema.statics.getTrendingMovies = function(limit = 10) {
  return this.find({ trending: true, isNowPlaying: true })
    .sort({ views: -1, bookings: -1 })
    .limit(limit)
    .exec();
};

// Static method to get featured movies
movieSchema.statics.getFeaturedMovies = function(limit = 5) {
  return this.find({ featured: true, isNowPlaying: true })
    .sort({ createdAt: -1 })
    .limit(limit)
    .exec();
};

export default mongoose.model('Movie', movieSchema);
