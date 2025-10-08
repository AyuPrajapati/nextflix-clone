import Movie from '../models/Movie.js';
import User from '../models/User.js';
import Booking from '../models/Booking.js';

// AI-powered recommendation system
class AIRecommendationService {
  
  // Get personalized movie recommendations for a user
  static async getPersonalizedRecommendations(userId, limit = 10) {
    try {
      const user = await User.findById(userId).populate('favorites');
      if (!user) {
        return this.getPopularMovies(limit);
      }

      // Get user's favorite genres
      const favoriteGenres = this.extractGenresFromMovies(user.favorites);
      
      // Get user's booking history
      const bookings = await Booking.find({ user: userId, status: 'completed' })
        .populate('movie');
      
      const bookedGenres = this.extractGenresFromMovies(bookings.map(b => b.movie));
      
      // Combine and weight genres
      const genrePreferences = this.combineGenrePreferences(favoriteGenres, bookedGenres);
      
      // Get recommendations based on preferences
      const recommendations = await this.getMoviesByGenrePreferences(
        genrePreferences, 
        userId, 
        limit
      );
      
      return recommendations;
    } catch (error) {
      console.error('Error getting personalized recommendations:', error);
      return this.getPopularMovies(limit);
    }
  }

  // Get trending movies based on recent bookings and views
  static async getTrendingMovies(limit = 10) {
    try {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      // Get movies with most bookings in last 30 days
      const trendingByBookings = await Booking.aggregate([
        {
          $match: {
            createdAt: { $gte: thirtyDaysAgo },
            status: { $in: ['confirmed', 'completed'] }
          }
        },
        {
          $group: {
            _id: '$movie',
            bookingCount: { $sum: 1 },
            totalRevenue: { $sum: '$pricing.finalAmount' }
          }
        },
        { $sort: { bookingCount: -1 } },
        { $limit: limit },
        {
          $lookup: {
            from: 'movies',
            localField: '_id',
            foreignField: '_id',
            as: 'movieDetails'
          }
        },
        { $unwind: '$movieDetails' }
      ]);

      return trendingByBookings.map(item => ({
        ...item.movieDetails,
        trendingScore: item.bookingCount,
        revenue: item.totalRevenue
      }));
    } catch (error) {
      console.error('Error getting trending movies:', error);
      return [];
    }
  }

  // Get similar movies based on genre, director, and actors
  static async getSimilarMovies(movieId, limit = 5) {
    try {
      const movie = await Movie.findById(movieId);
      if (!movie) return [];

      const genres = movie.genre ? movie.genre.split(',').map(g => g.trim()) : [];
      const director = movie.director;
      const actors = movie.actors ? movie.actors.split(',').map(a => a.trim()) : [];

      // Build similarity query
      const similarityQuery = {
        _id: { $ne: movieId },
        isNowPlaying: true,
        $or: [
          // Same genre
          { genre: { $regex: genres.join('|'), $options: 'i' } },
          // Same director
          { director: director },
          // Common actors
          { actors: { $regex: actors.slice(0, 3).join('|'), $options: 'i' } }
        ]
      };

      const similarMovies = await Movie.find(similarityQuery)
        .limit(limit * 2) // Get more to score and filter
        .lean();

      // Score movies based on similarity
      const scoredMovies = similarMovies.map(similarMovie => {
        let score = 0;
        
        // Genre similarity
        const similarGenres = similarMovie.genre ? 
          similarMovie.genre.split(',').map(g => g.trim()) : [];
        const genreOverlap = genres.filter(g => 
          similarGenres.some(sg => sg.toLowerCase().includes(g.toLowerCase()))
        ).length;
        score += genreOverlap * 3;

        // Director match
        if (similarMovie.director === director) {
          score += 5;
        }

        // Actor overlap
        const similarActors = similarMovie.actors ? 
          similarMovie.actors.split(',').map(a => a.trim()) : [];
        const actorOverlap = actors.filter(a => 
          similarActors.some(sa => sa.toLowerCase().includes(a.toLowerCase()))
        ).length;
        score += actorOverlap * 2;

        // Rating boost
        if (similarMovie.rating && similarMovie.rating !== 'N/A') {
          score += parseFloat(similarMovie.rating) / 2;
        }

        return { ...similarMovie, similarityScore: score };
      });

      // Sort by score and return top results
      return scoredMovies
        .sort((a, b) => b.similarityScore - a.similarityScore)
        .slice(0, limit);

    } catch (error) {
      console.error('Error getting similar movies:', error);
      return [];
    }
  }

  // Get movie recommendations based on time of day
  static async getTimeBasedRecommendations(limit = 10) {
    const hour = new Date().getHours();
    let genrePreferences = [];

    if (hour >= 6 && hour < 12) {
      // Morning: Light, uplifting content
      genrePreferences = ['Comedy', 'Animation', 'Family', 'Adventure'];
    } else if (hour >= 12 && hour < 17) {
      // Afternoon: Diverse content
      genrePreferences = ['Action', 'Drama', 'Comedy', 'Thriller'];
    } else if (hour >= 17 && hour < 22) {
      // Evening: Popular prime-time content
      genrePreferences = ['Action', 'Thriller', 'Drama', 'Sci-Fi'];
    } else {
      // Night: Intense or relaxing content
      genrePreferences = ['Horror', 'Thriller', 'Romance', 'Drama'];
    }

    try {
      const movies = await Movie.find({
        isNowPlaying: true,
        genre: { $regex: genrePreferences.join('|'), $options: 'i' }
      })
      .sort({ views: -1, rating: -1 })
      .limit(limit);

      return movies;
    } catch (error) {
      console.error('Error getting time-based recommendations:', error);
      return [];
    }
  }

  // Get popular movies as fallback
  static async getPopularMovies(limit = 10) {
    try {
      return await Movie.find({ isNowPlaying: true })
        .sort({ bookings: -1, views: -1, rating: -1 })
        .limit(limit);
    } catch (error) {
      console.error('Error getting popular movies:', error);
      return [];
    }
  }

  // Helper method to extract genres from movies
  static extractGenresFromMovies(movies) {
    const genreCount = {};
    
    movies.forEach(movie => {
      if (movie.genre) {
        const genres = movie.genre.split(',').map(g => g.trim());
        genres.forEach(genre => {
          genreCount[genre] = (genreCount[genre] || 0) + 1;
        });
      }
    });

    return genreCount;
  }

  // Combine genre preferences from favorites and bookings
  static combineGenrePreferences(favoriteGenres, bookedGenres) {
    const combined = { ...favoriteGenres };
    
    Object.keys(bookedGenres).forEach(genre => {
      combined[genre] = (combined[genre] || 0) + (bookedGenres[genre] * 0.7);
    });

    // Sort by preference score
    return Object.entries(combined)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5) // Top 5 preferred genres
      .map(([genre]) => genre);
  }

  // Get movies based on genre preferences
  static async getMoviesByGenrePreferences(genrePreferences, userId, limit) {
    try {
      // Get user's already seen movies to exclude
      const user = await User.findById(userId).populate('favorites');
      const bookings = await Booking.find({ user: userId });
      
      const excludeIds = [
        ...user.favorites.map(m => m._id),
        ...bookings.map(b => b.movie)
      ];

      const movies = await Movie.find({
        _id: { $nin: excludeIds },
        isNowPlaying: true,
        genre: { $regex: genrePreferences.join('|'), $options: 'i' }
      })
      .sort({ rating: -1, views: -1 })
      .limit(limit);

      return movies;
    } catch (error) {
      console.error('Error getting movies by genre preferences:', error);
      return [];
    }
  }

  // Get recommendations for new users (no history)
  static async getNewUserRecommendations(limit = 10) {
    try {
      // Get a mix of popular and highly rated movies
      const popularMovies = await Movie.find({ isNowPlaying: true })
        .sort({ bookings: -1 })
        .limit(Math.ceil(limit / 2));

      const topRatedMovies = await Movie.find({ 
        isNowPlaying: true,
        rating: { $ne: 'N/A', $gte: '7.0' }
      })
      .sort({ rating: -1 })
      .limit(Math.floor(limit / 2));

      // Combine and shuffle
      const combined = [...popularMovies, ...topRatedMovies];
      return this.shuffleArray(combined).slice(0, limit);
    } catch (error) {
      console.error('Error getting new user recommendations:', error);
      return [];
    }
  }

  // Utility method to shuffle array
  static shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }
}

export default AIRecommendationService;
