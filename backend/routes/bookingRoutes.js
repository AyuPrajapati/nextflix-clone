import express from 'express';
import { body, validationResult } from 'express-validator';
import Booking from '../models/Booking.js';
import Movie from '../models/Movie.js';
import User from '../models/User.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

// Coupon codes configuration
const COUPON_CODES = {
  'MOVIE50': { discount: 50, type: 'percentage', description: '50% off' },
  'FIRST100': { discount: 5, type: 'fixed', description: '$5 off' },
  'STUDENT20': { discount: 20, type: 'percentage', description: '20% off' },
  'WEEKEND15': { discount: 15, type: 'percentage', description: '15% off' },
};

// Validate coupon code
router.post('/validate-coupon', [
  body('couponCode')
    .notEmpty()
    .withMessage('Coupon code is required'),
  body('amount')
    .isNumeric()
    .withMessage('Amount must be a number'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { couponCode, amount } = req.body;
    const coupon = COUPON_CODES[couponCode.toUpperCase()];

    if (!coupon) {
      return res.status(400).json({
        success: false,
        message: 'Invalid coupon code',
      });
    }

    let discountAmount = 0;
    if (coupon.type === 'percentage') {
      discountAmount = Math.round((amount * coupon.discount) / 100 * 100) / 100;
    } else {
      discountAmount = coupon.discount;
    }

    // Ensure discount doesn't exceed the total amount
    discountAmount = Math.min(discountAmount, amount);

    res.json({
      success: true,
      data: {
        valid: true,
        discount: discountAmount,
        description: coupon.description,
        type: coupon.type,
        finalAmount: Math.max(0, amount - discountAmount),
      },
    });
  } catch (error) {
    console.error('Error validating coupon:', error);
    res.status(500).json({
      success: false,
      message: 'Error validating coupon',
      error: error.message,
    });
  }
});

// Create a new booking
router.post('/', auth, [
  body('movieId')
    .notEmpty()
    .withMessage('Movie ID is required'),
  body('showtime.time')
    .notEmpty()
    .withMessage('Showtime is required'),
  body('showtime.date')
    .isISO8601()
    .withMessage('Valid showtime date is required'),
  body('seats.count')
    .isInt({ min: 1, max: 10 })
    .withMessage('Seat count must be between 1 and 10'),
  body('resolution.quality')
    .isIn(['720p', '1080p', '4K'])
    .withMessage('Invalid resolution quality'),
  body('resolution.price')
    .isNumeric()
    .withMessage('Resolution price must be a number'),
  body('customerInfo.name')
    .notEmpty()
    .withMessage('Customer name is required'),
  body('customerInfo.email')
    .isEmail()
    .withMessage('Valid email is required'),
  body('customerInfo.phone')
    .notEmpty()
    .withMessage('Phone number is required'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const {
      movieId,
      showtime,
      seats,
      resolution,
      customerInfo,
      couponCode,
      notes,
    } = req.body;

    // Verify movie exists
    const movie = await Movie.findById(movieId);
    if (!movie) {
      return res.status(404).json({
        success: false,
        message: 'Movie not found',
      });
    }

    // Verify user exists
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Calculate pricing
    const basePrice = resolution.price * seats.count;
    let discount = { amount: 0, couponCode: '', type: 'fixed' };

    // Apply coupon if provided
    if (couponCode) {
      const coupon = COUPON_CODES[couponCode.toUpperCase()];
      if (coupon) {
        let discountAmount = 0;
        if (coupon.type === 'percentage') {
          discountAmount = Math.round((basePrice * coupon.discount) / 100 * 100) / 100;
        } else {
          discountAmount = coupon.discount;
        }
        
        discount = {
          amount: Math.min(discountAmount, basePrice),
          couponCode: couponCode.toUpperCase(),
          type: coupon.type,
        };
      }
    }

    const taxes = Math.round(basePrice * 0.1 * 100) / 100; // 10% tax
    const totalPrice = basePrice - discount.amount;
    const finalAmount = totalPrice + taxes;

    // Create booking
    const booking = new Booking({
      user: req.user.id,
      movie: movieId,
      showtime: {
        time: showtime.time,
        date: new Date(showtime.date),
        screen: showtime.screen || 'Screen 1',
      },
      seats: {
        count: seats.count,
        numbers: seats.numbers || [],
      },
      resolution,
      pricing: {
        basePrice,
        totalPrice,
        discount,
        taxes,
        finalAmount,
      },
      customerInfo,
      notes: notes || '',
    });

    await booking.save();

    // Increment movie bookings count
    await movie.incrementBookings();

    // Populate the booking with movie details
    await booking.populate('movie', 'title poster genre rating runtime');

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: booking,
    });
  } catch (error) {
    console.error('Error creating booking:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating booking',
      error: error.message,
    });
  }
});

// Get user's bookings
router.get('/my-bookings', auth, async (req, res) => {
  try {
    const {
      status,
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = req.query;

    const skip = (page - 1) * limit;
    const options = {
      status,
      limit: parseInt(limit),
      skip,
      sortBy,
      sortOrder: sortOrder === 'desc' ? -1 : 1,
    };

    const bookings = await Booking.getUserBookings(req.user.id, options);
    const total = await Booking.countDocuments({ 
      user: req.user.id,
      ...(status && { status }),
    });

    res.json({
      success: true,
      data: {
        bookings,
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
    console.error('Error fetching user bookings:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching bookings',
      error: error.message,
    });
  }
});

// Get booking by ID
router.get('/:bookingId', auth, async (req, res) => {
  try {
    const { bookingId } = req.params;

    const booking = await Booking.findById(bookingId)
      .populate('movie', 'title poster genre rating runtime director')
      .populate('user', 'name email');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
    }

    // Check if user owns this booking or is admin
    if (booking.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied',
      });
    }

    res.json({
      success: true,
      data: booking,
    });
  } catch (error) {
    console.error('Error fetching booking:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching booking',
      error: error.message,
    });
  }
});

// Get booking by reference number
router.get('/reference/:reference', async (req, res) => {
  try {
    const { reference } = req.params;

    const booking = await Booking.findOne({ bookingReference: reference.toUpperCase() })
      .populate('movie', 'title poster genre rating runtime director')
      .populate('user', 'name email');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
    }

    res.json({
      success: true,
      data: booking,
    });
  } catch (error) {
    console.error('Error fetching booking by reference:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching booking',
      error: error.message,
    });
  }
});

// Confirm booking (payment simulation)
router.put('/:bookingId/confirm', auth, async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { paymentMethod = 'card' } = req.body;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
    }

    // Check if user owns this booking
    if (booking.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied',
      });
    }

    // Check if booking is in pending status
    if (booking.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Booking cannot be confirmed',
      });
    }

    // Simulate payment processing
    booking.status = 'confirmed';
    booking.paymentStatus = 'completed';
    booking.paymentMethod = paymentMethod;
    booking.paymentId = `pay_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    await booking.save();

    res.json({
      success: true,
      message: 'Booking confirmed successfully',
      data: booking,
    });
  } catch (error) {
    console.error('Error confirming booking:', error);
    res.status(500).json({
      success: false,
      message: 'Error confirming booking',
      error: error.message,
    });
  }
});

// Cancel booking
router.put('/:bookingId/cancel', auth, [
  body('reason')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Cancellation reason cannot exceed 500 characters'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { bookingId } = req.params;
    const { reason = '' } = req.body;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
    }

    // Check if user owns this booking
    if (booking.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied',
      });
    }

    // Check if booking can be cancelled
    if (booking.status === 'cancelled' || booking.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Booking cannot be cancelled',
      });
    }

    // Calculate refund amount
    const refundAmount = booking.calculateRefundAmount();

    // Cancel booking
    await booking.cancel(reason);
    if (refundAmount > 0) {
      await booking.processRefund(refundAmount);
    }

    res.json({
      success: true,
      message: 'Booking cancelled successfully',
      data: {
        booking,
        refundAmount,
      },
    });
  } catch (error) {
    console.error('Error cancelling booking:', error);
    res.status(500).json({
      success: false,
      message: 'Error cancelling booking',
      error: error.message,
    });
  }
});

// Check-in for booking
router.put('/:bookingId/checkin', auth, async (req, res) => {
  try {
    const { bookingId } = req.params;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
    }

    // Check if user owns this booking or is admin
    if (booking.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied',
      });
    }

    // Check if booking is confirmed
    if (booking.status !== 'confirmed') {
      return res.status(400).json({
        success: false,
        message: 'Only confirmed bookings can be checked in',
      });
    }

    // Check if already checked in
    if (booking.checkedIn) {
      return res.status(400).json({
        success: false,
        message: 'Booking already checked in',
      });
    }

    // Check if showtime is today or in the past
    const today = new Date();
    const showDate = new Date(booking.showtime.date);
    
    if (showDate.toDateString() !== today.toDateString() && showDate > today) {
      return res.status(400).json({
        success: false,
        message: 'Check-in is only available on the show date',
      });
    }

    // Check in
    await booking.checkIn();

    res.json({
      success: true,
      message: 'Checked in successfully',
      data: booking,
    });
  } catch (error) {
    console.error('Error checking in:', error);
    res.status(500).json({
      success: false,
      message: 'Error checking in',
      error: error.message,
    });
  }
});

// Get booking statistics (admin only)
router.get('/admin/stats', auth, async (req, res) => {
  try {
    // Check if user is admin
    const user = await User.findById(req.user.id);
    if (!user || user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Admin access required',
      });
    }

    const { startDate, endDate } = req.query;
    
    // Default to last 30 days if no dates provided
    const end = endDate ? new Date(endDate) : new Date();
    const start = startDate ? new Date(startDate) : new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000);

    const stats = await Booking.getBookingStats(start, end);
    const popularMovies = await Booking.getPopularMovies(10, 30);

    res.json({
      success: true,
      data: {
        period: { start, end },
        stats: stats[0] || {
          totalBookings: 0,
          totalRevenue: 0,
          totalSeats: 0,
          avgBookingValue: 0,
          confirmedBookings: 0,
          cancelledBookings: 0,
        },
        popularMovies,
      },
    });
  } catch (error) {
    console.error('Error fetching booking stats:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching booking statistics',
      error: error.message,
    });
  }
});

export default router;
