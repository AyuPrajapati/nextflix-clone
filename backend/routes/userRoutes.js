import express from 'express';
import { body, validationResult } from 'express-validator';
import User from '../models/User.js';
import Movie from '../models/Movie.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

// Get user favorites
router.get('/favorites', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .populate('favorites', 'title poster genre rating runtime year director');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.json({
      success: true,
      data: user.favorites,
    });
  } catch (error) {
    console.error('Error fetching favorites:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching favorites',
      error: error.message,
    });
  }
});

// Add movie to favorites
router.post('/favorites/:movieId', auth, async (req, res) => {
  try {
    const { movieId } = req.params;

    // Check if movie exists
    const movie = await Movie.findById(movieId);
    if (!movie) {
      return res.status(404).json({
        success: false,
        message: 'Movie not found',
      });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Check if already in favorites
    if (user.isFavorite(movieId)) {
      return res.status(400).json({
        success: false,
        message: 'Movie is already in favorites',
      });
    }

    // Add to favorites
    await user.addToFavorites(movieId);

    res.json({
      success: true,
      message: 'Movie added to favorites',
      data: {
        movieId,
        movie: {
          title: movie.title,
          poster: movie.poster,
        },
      },
    });
  } catch (error) {
    console.error('Error adding to favorites:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding to favorites',
      error: error.message,
    });
  }
});

// Remove movie from favorites
router.delete('/favorites/:movieId', auth, async (req, res) => {
  try {
    const { movieId } = req.params;

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Check if in favorites
    if (!user.isFavorite(movieId)) {
      return res.status(400).json({
        success: false,
        message: 'Movie is not in favorites',
      });
    }

    // Remove from favorites
    await user.removeFromFavorites(movieId);

    res.json({
      success: true,
      message: 'Movie removed from favorites',
      data: {
        movieId,
      },
    });
  } catch (error) {
    console.error('Error removing from favorites:', error);
    res.status(500).json({
      success: false,
      message: 'Error removing from favorites',
      error: error.message,
    });
  }
});

// Check if movie is in favorites
router.get('/favorites/:movieId/check', auth, async (req, res) => {
  try {
    const { movieId } = req.params;

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    const isFavorite = user.isFavorite(movieId);

    res.json({
      success: true,
      data: {
        isFavorite,
        movieId,
      },
    });
  } catch (error) {
    console.error('Error checking favorite status:', error);
    res.status(500).json({
      success: false,
      message: 'Error checking favorite status',
      error: error.message,
    });
  }
});

// Update user preferences
router.put('/preferences', auth, [
  body('genres')
    .optional()
    .isArray()
    .withMessage('Genres must be an array'),
  body('notifications.email')
    .optional()
    .isBoolean()
    .withMessage('Email notification preference must be boolean'),
  body('notifications.push')
    .optional()
    .isBoolean()
    .withMessage('Push notification preference must be boolean'),
  body('language')
    .optional()
    .isString()
    .isLength({ min: 2, max: 5 })
    .withMessage('Language must be a valid language code'),
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { genres, notifications, language } = req.body;

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Update preferences
    if (genres !== undefined) {
      user.preferences.genres = genres;
    }
    
    if (notifications) {
      if (notifications.email !== undefined) {
        user.preferences.notifications.email = notifications.email;
      }
      if (notifications.push !== undefined) {
        user.preferences.notifications.push = notifications.push;
      }
    }
    
    if (language !== undefined) {
      user.preferences.language = language;
    }

    await user.save();

    res.json({
      success: true,
      message: 'Preferences updated successfully',
      data: user.preferences,
    });
  } catch (error) {
    console.error('Error updating preferences:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating preferences',
      error: error.message,
    });
  }
});

// Get user preferences
router.get('/preferences', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.json({
      success: true,
      data: user.preferences,
    });
  } catch (error) {
    console.error('Error fetching preferences:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching preferences',
      error: error.message,
    });
  }
});

// Get user statistics
router.get('/stats', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .populate('favorites', 'title genre');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Calculate favorite genres
    const genreCount = {};
    user.favorites.forEach(movie => {
      if (movie.genre) {
        const genres = movie.genre.split(', ');
        genres.forEach(genre => {
          genreCount[genre] = (genreCount[genre] || 0) + 1;
        });
      }
    });

    const favoriteGenres = Object.entries(genreCount)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([genre, count]) => ({ genre, count }));

    const stats = {
      totalFavorites: user.favorites.length,
      favoriteGenres,
      memberSince: user.createdAt,
      lastLogin: user.lastLogin,
      preferences: user.preferences,
    };

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error('Error fetching user stats:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user stats',
      error: error.message,
    });
  }
});

// Deactivate user account
router.put('/deactivate', auth, [
  body('password')
    .notEmpty()
    .withMessage('Password is required to deactivate account'),
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { password } = req.body;

    // Get user with password
    const user = await User.findById(req.user.id).select('+password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Invalid password',
      });
    }

    // Deactivate account
    user.isActive = false;
    await user.save();

    res.json({
      success: true,
      message: 'Account deactivated successfully',
    });
  } catch (error) {
    console.error('Error deactivating account:', error);
    res.status(500).json({
      success: false,
      message: 'Error deactivating account',
      error: error.message,
    });
  }
});

// Get user profile by ID (public info only)
router.get('/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId)
      .select('name avatar createdAt preferences.language');

    if (!user || !user.isActive) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.json({
      success: true,
      data: {
        id: user._id,
        name: user.name,
        avatar: user.avatar,
        memberSince: user.createdAt,
        language: user.preferences.language,
      },
    });
  } catch (error) {
    console.error('Error fetching user profile:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user profile',
      error: error.message,
    });
  }
});

export default router;
