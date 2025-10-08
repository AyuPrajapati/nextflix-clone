import express from 'express';
import axios from 'axios';
import Movie from '../models/Movie.js';
import { auth, optionalAuth } from '../middleware/auth.js';
import { validateQuery } from '../middleware/validation.js';

const router = express.Router();

// Get all movies with search and filtering
router.get('/', optionalAuth, validateQuery, async (req, res) => {
  try {
    const {
      search = '',
      genre = '',
      year = '',
      rating = '',
      page = 1,
      limit = 20,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      featured = false,
      trending = false,
    } = req.query;

    const skip = (page - 1) * limit;
    const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

    // Build query
    const query = { isNowPlaying: true };

    if (search) {
      query.$text = { $search: search };
    }

    if (genre && genre !== 'all') {
      query.genre = new RegExp(genre, 'i');
    }

    if (year) {
      query.year = year;
    }

    if (rating) {
      query.rating = { $gte: parseFloat(rating) };
    }

    if (featured === 'true') {
      query.featured = true;
    }

    if (trending === 'true') {
      query.trending = true;
    }

    const movies = await Movie.find(query)
      .sort(sort)
      .limit(parseInt(limit))
      .skip(skip)
      .select('-__v');

    const total = await Movie.countDocuments(query);

    res.json({
      success: true,
      data: {
        movies,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total,
          hasNext: page * limit < total,
          hasPrev: page > 1,
        },
      },
    });
  } catch (error) {
    console.error('Error fetching movies:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching movies',
      error: error.message,
    });
  }
});

// Search movies from OMDb API
router.get('/search', async (req, res) => {
  try {
    const { q: query, page = 1 } = req.query;

    if (!query) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required',
      });
    }

    const omdbApiKey = process.env.OMDB_API_KEY;
    if (!omdbApiKey) {
      return res.status(500).json({
        success: false,
        message: 'OMDb API key not configured',
      });
    }

    const response = await axios.get('http://www.omdbapi.com/', {
      params: {
        apikey: omdbApiKey,
        s: query,
        page,
        type: 'movie',
      },
    });

    if (response.data.Response === 'False') {
      return res.json({
        success: true,
        data: {
          movies: [],
          totalResults: 0,
          message: response.data.Error,
        },
      });
    }

    // Get detailed information for each movie
    const moviePromises = response.data.Search.slice(0, 10).map(async (movie) => {
      try {
        const detailResponse = await axios.get('http://www.omdbapi.com/', {
          params: {
            apikey: omdbApiKey,
            i: movie.imdbID,
            plot: 'short',
          },
        });

        if (detailResponse.data.Response === 'True') {
          return {
            imdbID: detailResponse.data.imdbID,
            title: detailResponse.data.Title,
            year: detailResponse.data.Year,
            genre: detailResponse.data.Genre,
            director: detailResponse.data.Director,
            actors: detailResponse.data.Actors,
            plot: detailResponse.data.Plot,
            poster: detailResponse.data.Poster !== 'N/A' 
              ? detailResponse.data.Poster 
              : 'https://via.placeholder.com/300x450?text=No+Poster',
            rating: detailResponse.data.imdbRating,
            runtime: detailResponse.data.Runtime,
            language: detailResponse.data.Language,
            country: detailResponse.data.Country,
            awards: detailResponse.data.Awards,
            metascore: detailResponse.data.Metascore,
            imdbRating: detailResponse.data.imdbRating,
            imdbVotes: detailResponse.data.imdbVotes,
            boxOffice: detailResponse.data.BoxOffice,
            production: detailResponse.data.Production,
            website: detailResponse.data.Website,
          };
        }
        return null;
      } catch (error) {
        console.error('Error fetching movie details:', error);
        return null;
      }
    });

    const detailedMovies = (await Promise.all(moviePromises)).filter(Boolean);

    res.json({
      success: true,
      data: {
        movies: detailedMovies,
        totalResults: parseInt(response.data.totalResults),
        page: parseInt(page),
      },
    });
  } catch (error) {
    console.error('Error searching movies:', error);
    res.status(500).json({
      success: false,
      message: 'Error searching movies',
      error: error.message,
    });
  }
});

// Get featured movies
router.get('/featured', async (req, res) => {
  try {
    const { limit = 5 } = req.query;
    
    const movies = await Movie.getFeaturedMovies(parseInt(limit));

    res.json({
      success: true,
      data: movies,
    });
  } catch (error) {
    console.error('Error fetching featured movies:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching featured movies',
      error: error.message,
    });
  }
});

// Get trending movies
router.get('/trending', async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    const movies = await Movie.getTrendingMovies(parseInt(limit));

    res.json({
      success: true,
      data: movies,
    });
  } catch (error) {
    console.error('Error fetching trending movies:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching trending movies',
      error: error.message,
    });
  }
});

// Get single movie by ID
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const { id } = req.params;
    
    let movie;
    
    // Try to find by MongoDB ObjectId first, then by imdbID
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      movie = await Movie.findById(id);
    } else {
      movie = await Movie.findOne({ imdbID: id });
    }

    if (!movie) {
      return res.status(404).json({
        success: false,
        message: 'Movie not found',
      });
    }

    // Increment views
    await movie.incrementViews();

    res.json({
      success: true,
      data: movie,
    });
  } catch (error) {
    console.error('Error fetching movie:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching movie',
      error: error.message,
    });
  }
});

// Add movie to database (from OMDb data)
router.post('/', auth, async (req, res) => {
  try {
    const { imdbID } = req.body;

    if (!imdbID) {
      return res.status(400).json({
        success: false,
        message: 'IMDb ID is required',
      });
    }

    // Check if movie already exists
    const existingMovie = await Movie.findOne({ imdbID });
    if (existingMovie) {
      return res.status(400).json({
        success: false,
        message: 'Movie already exists in database',
        data: existingMovie,
      });
    }

    // Fetch movie data from OMDb
    const omdbApiKey = process.env.OMDB_API_KEY;
    const response = await axios.get('http://www.omdbapi.com/', {
      params: {
        apikey: omdbApiKey,
        i: imdbID,
        plot: 'full',
      },
    });

    if (response.data.Response === 'False') {
      return res.status(404).json({
        success: false,
        message: response.data.Error,
      });
    }

    const omdbData = response.data;

    // Create movie with default cinema data
    const movieData = {
      imdbID: omdbData.imdbID,
      title: omdbData.Title,
      year: omdbData.Year,
      genre: omdbData.Genre,
      director: omdbData.Director,
      actors: omdbData.Actors,
      plot: omdbData.Plot,
      poster: omdbData.Poster !== 'N/A' 
        ? omdbData.Poster 
        : 'https://via.placeholder.com/300x450?text=No+Poster',
      rating: omdbData.imdbRating,
      runtime: omdbData.Runtime,
      language: omdbData.Language,
      country: omdbData.Country,
      awards: omdbData.Awards,
      metascore: omdbData.Metascore,
      imdbRating: omdbData.imdbRating,
      imdbVotes: omdbData.imdbVotes,
      boxOffice: omdbData.BoxOffice,
      production: omdbData.Production,
      website: omdbData.Website,
      // Default cinema data
      showtimes: [
        { time: '10:00 AM', price: 12, screen: 'Screen 1' },
        { time: '1:30 PM', price: 15, screen: 'Screen 1' },
        { time: '4:00 PM', price: 15, screen: 'Screen 2' },
        { time: '7:30 PM', price: 18, screen: 'Screen 2' },
        { time: '10:00 PM', price: 18, screen: 'Screen 3' },
      ],
      resolutions: [
        { quality: '720p', price: 10 },
        { quality: '1080p', price: 15 },
        { quality: '4K', price: 25 },
      ],
    };

    const movie = new Movie(movieData);
    await movie.save();

    res.status(201).json({
      success: true,
      message: 'Movie added successfully',
      data: movie,
    });
  } catch (error) {
    console.error('Error adding movie:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding movie',
      error: error.message,
    });
  }
});

// Update movie
router.put('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const movie = await Movie.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: true }
    );

    if (!movie) {
      return res.status(404).json({
        success: false,
        message: 'Movie not found',
      });
    }

    res.json({
      success: true,
      message: 'Movie updated successfully',
      data: movie,
    });
  } catch (error) {
    console.error('Error updating movie:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating movie',
      error: error.message,
    });
  }
});

// Delete movie
router.delete('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;

    const movie = await Movie.findByIdAndDelete(id);

    if (!movie) {
      return res.status(404).json({
        success: false,
        message: 'Movie not found',
      });
    }

    res.json({
      success: true,
      message: 'Movie deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting movie:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting movie',
      error: error.message,
    });
  }
});

// Get movie showtimes
router.get('/:id/showtimes', async (req, res) => {
  try {
    const { id } = req.params;
    const { date } = req.query;

    const movie = await Movie.findById(id);
    if (!movie) {
      return res.status(404).json({
        success: false,
        message: 'Movie not found',
      });
    }

    let showtimes = movie.showtimes;

    // Filter by date if provided
    if (date) {
      // In a real app, you'd filter showtimes by date
      // For now, we'll return all showtimes
    }

    res.json({
      success: true,
      data: {
        movie: {
          id: movie._id,
          title: movie.title,
          poster: movie.poster,
          runtime: movie.runtime,
        },
        showtimes,
      },
    });
  } catch (error) {
    console.error('Error fetching showtimes:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching showtimes',
      error: error.message,
    });
  }
});

export default router;
