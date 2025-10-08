import express from 'express';
import AIRecommendationService from '../services/aiRecommendations.js';
import { auth, optionalAuth } from '../middleware/auth.js';
import { validateQuery } from '../middleware/validation.js';

const router = express.Router();

// Get personalized recommendations for authenticated users
router.get('/personalized', auth, async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    const recommendations = await AIRecommendationService.getPersonalizedRecommendations(
      req.user.id,
      parseInt(limit)
    );

    res.json({
      success: true,
      data: {
        recommendations,
        type: 'personalized',
        userId: req.user.id,
      },
    });
  } catch (error) {
    console.error('Error getting personalized recommendations:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting personalized recommendations',
      error: error.message,
    });
  }
});

// Get trending movies
router.get('/trending', async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    const trendingMovies = await AIRecommendationService.getTrendingMovies(parseInt(limit));

    res.json({
      success: true,
      data: {
        movies: trendingMovies,
        type: 'trending',
      },
    });
  } catch (error) {
    console.error('Error getting trending movies:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting trending movies',
      error: error.message,
    });
  }
});

// Get similar movies based on a specific movie
router.get('/similar/:movieId', async (req, res) => {
  try {
    const { movieId } = req.params;
    const { limit = 5 } = req.query;
    
    const similarMovies = await AIRecommendationService.getSimilarMovies(
      movieId,
      parseInt(limit)
    );

    res.json({
      success: true,
      data: {
        movies: similarMovies,
        type: 'similar',
        baseMovieId: movieId,
      },
    });
  } catch (error) {
    console.error('Error getting similar movies:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting similar movies',
      error: error.message,
    });
  }
});

// Get time-based recommendations
router.get('/time-based', async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    const recommendations = await AIRecommendationService.getTimeBasedRecommendations(
      parseInt(limit)
    );

    res.json({
      success: true,
      data: {
        movies: recommendations,
        type: 'time-based',
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('Error getting time-based recommendations:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting time-based recommendations',
      error: error.message,
    });
  }
});

// Get popular movies
router.get('/popular', async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    const popularMovies = await AIRecommendationService.getPopularMovies(parseInt(limit));

    res.json({
      success: true,
      data: {
        movies: popularMovies,
        type: 'popular',
      },
    });
  } catch (error) {
    console.error('Error getting popular movies:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting popular movies',
      error: error.message,
    });
  }
});

// Get recommendations for new users
router.get('/new-user', async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    const recommendations = await AIRecommendationService.getNewUserRecommendations(
      parseInt(limit)
    );

    res.json({
      success: true,
      data: {
        movies: recommendations,
        type: 'new-user',
      },
    });
  } catch (error) {
    console.error('Error getting new user recommendations:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting new user recommendations',
      error: error.message,
    });
  }
});

// Get mixed recommendations (combines multiple types)
router.get('/mixed', optionalAuth, async (req, res) => {
  try {
    const { limit = 20 } = req.query;
    const perType = Math.ceil(parseInt(limit) / 4);
    
    let recommendations = [];

    // If user is authenticated, get personalized recommendations
    if (req.user) {
      const personalized = await AIRecommendationService.getPersonalizedRecommendations(
        req.user.id,
        perType
      );
      recommendations.push(...personalized.map(movie => ({ ...movie, recommendationType: 'personalized' })));
    }

    // Get trending movies
    const trending = await AIRecommendationService.getTrendingMovies(perType);
    recommendations.push(...trending.map(movie => ({ ...movie, recommendationType: 'trending' })));

    // Get time-based recommendations
    const timeBased = await AIRecommendationService.getTimeBasedRecommendations(perType);
    recommendations.push(...timeBased.map(movie => ({ ...movie, recommendationType: 'time-based' })));

    // Get popular movies
    const popular = await AIRecommendationService.getPopularMovies(perType);
    recommendations.push(...popular.map(movie => ({ ...movie, recommendationType: 'popular' })));

    // Remove duplicates and shuffle
    const uniqueRecommendations = recommendations.filter((movie, index, self) =>
      index === self.findIndex(m => m._id.toString() === movie._id.toString())
    );

    const shuffled = AIRecommendationService.shuffleArray(uniqueRecommendations);

    res.json({
      success: true,
      data: {
        movies: shuffled.slice(0, parseInt(limit)),
        type: 'mixed',
        authenticated: !!req.user,
      },
    });
  } catch (error) {
    console.error('Error getting mixed recommendations:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting mixed recommendations',
      error: error.message,
    });
  }
});

export default router;
