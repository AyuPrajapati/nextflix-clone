import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  movie: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Movie',
    required: true,
  },
  showtime: {
    time: {
      type: String,
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    screen: {
      type: String,
      default: 'Screen 1',
    },
  },
  seats: {
    count: {
      type: Number,
      required: true,
      min: 1,
      max: 10,
    },
    numbers: [String], // e.g., ['A1', 'A2', 'A3']
  },
  movieType: {
    type: String,
    enum: ['2D', '3D', '4D', 'IMAX', 'DOLBY'],
    required: true,
  },
  movieFormat: {
    type: String,
    enum: ['Standard', 'Premium', 'VIP', 'Recliner'],
    required: true,
  },
  resolution: {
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
  },
  pricing: {
    basePrice: {
      type: Number,
      required: true,
      min: 0,
    },
    totalPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    discount: {
      amount: {
        type: Number,
        default: 0,
        min: 0,
      },
      couponCode: {
        type: String,
        default: '',
      },
      type: {
        type: String,
        enum: ['percentage', 'fixed'],
        default: 'fixed',
      },
    },
    taxes: {
      type: Number,
      default: 0,
      min: 0,
    },
    finalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed'],
    default: 'pending',
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed', 'refunded'],
    default: 'pending',
  },
  paymentMethod: {
    type: String,
    enum: ['credit_card', 'debit_card', 'paypal', 'google_pay', 'apple_pay', 'upi', 'net_banking', 'wallet', 'cash'],
    default: 'credit_card',
  },
  paymentDetails: {
    cardNumber: String,
    cardHolder: String,
    expiryDate: String,
    upiId: String,
    walletType: String,
    bankName: String,
  },
  paymentId: {
    type: String,
    default: '',
  },
  bookingReference: {
    type: String,
    unique: true,
    required: true,
  },
  customerInfo: {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
      required: true,
    },
  },
  notes: {
    type: String,
    maxlength: 500,
  },
  qrCode: {
    type: String, // Base64 encoded QR code
  },
  checkedIn: {
    type: Boolean,
    default: false,
  },
  checkedInAt: {
    type: Date,
  },
  cancelledAt: {
    type: Date,
  },
  cancellationReason: {
    type: String,
  },
  refundAmount: {
    type: Number,
    default: 0,
  },
  refundedAt: {
    type: Date,
  },
}, {
  timestamps: true,
});

// Indexes for better query performance
bookingSchema.index({ user: 1 });
bookingSchema.index({ movie: 1 });
bookingSchema.index({ bookingReference: 1 });
bookingSchema.index({ status: 1 });
bookingSchema.index({ paymentStatus: 1 });
bookingSchema.index({ 'showtime.date': 1 });
bookingSchema.index({ createdAt: -1 });

// Generate booking reference before saving
bookingSchema.pre('save', function(next) {
  if (!this.bookingReference) {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substr(2, 5);
    this.bookingReference = `BK${timestamp}${random}`.toUpperCase();
  }
  next();
});

// Virtual for booking age
bookingSchema.virtual('bookingAge').get(function() {
  return Date.now() - this.createdAt.getTime();
});

// Virtual for is upcoming
bookingSchema.virtual('isUpcoming').get(function() {
  return this.showtime.date > new Date();
});

// Virtual for is past
bookingSchema.virtual('isPast').get(function() {
  return this.showtime.date < new Date();
});

// Method to confirm booking
bookingSchema.methods.confirm = function() {
  this.status = 'confirmed';
  this.paymentStatus = 'completed';
  return this.save();
};

// Method to cancel booking
bookingSchema.methods.cancel = function(reason = '') {
  this.status = 'cancelled';
  this.cancelledAt = new Date();
  this.cancellationReason = reason;
  return this.save();
};

// Method to check in
bookingSchema.methods.checkIn = function() {
  this.checkedIn = true;
  this.checkedInAt = new Date();
  this.status = 'completed';
  return this.save();
};

// Method to process refund
bookingSchema.methods.processRefund = function(amount) {
  this.refundAmount = amount;
  this.refundedAt = new Date();
  this.paymentStatus = 'refunded';
  return this.save();
};

// Method to calculate refund amount based on cancellation time
bookingSchema.methods.calculateRefundAmount = function() {
  const now = new Date();
  const showDate = this.showtime.date;
  const hoursUntilShow = (showDate - now) / (1000 * 60 * 60);
  
  let refundPercentage = 0;
  
  if (hoursUntilShow >= 24) {
    refundPercentage = 0.9; // 90% refund
  } else if (hoursUntilShow >= 12) {
    refundPercentage = 0.75; // 75% refund
  } else if (hoursUntilShow >= 6) {
    refundPercentage = 0.5; // 50% refund
  } else if (hoursUntilShow >= 2) {
    refundPercentage = 0.25; // 25% refund
  }
  // No refund if less than 2 hours
  
  return Math.round(this.pricing.finalAmount * refundPercentage * 100) / 100;
};

// Static method to get user bookings
bookingSchema.statics.getUserBookings = function(userId, options = {}) {
  const {
    status,
    limit = 20,
    skip = 0,
    sortBy = 'createdAt',
    sortOrder = -1,
  } = options;

  const query = { user: userId };
  
  if (status) {
    query.status = status;
  }

  return this.find(query)
    .populate('movie', 'title poster genre rating runtime')
    .sort({ [sortBy]: sortOrder })
    .limit(limit)
    .skip(skip)
    .exec();
};

// Static method to get movie bookings
bookingSchema.statics.getMovieBookings = function(movieId, options = {}) {
  const {
    date,
    status = 'confirmed',
    limit = 100,
    skip = 0,
  } = options;

  const query = { movie: movieId, status };
  
  if (date) {
    const startDate = new Date(date);
    const endDate = new Date(date);
    endDate.setDate(endDate.getDate() + 1);
    
    query['showtime.date'] = {
      $gte: startDate,
      $lt: endDate,
    };
  }

  return this.find(query)
    .populate('user', 'name email')
    .sort({ 'showtime.date': 1, 'showtime.time': 1 })
    .limit(limit)
    .skip(skip)
    .exec();
};

// Static method to get booking statistics
bookingSchema.statics.getBookingStats = function(startDate, endDate) {
  const matchStage = {
    createdAt: {
      $gte: new Date(startDate),
      $lte: new Date(endDate),
    },
  };

  return this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalBookings: { $sum: 1 },
        totalRevenue: { $sum: '$pricing.finalAmount' },
        totalSeats: { $sum: '$seats.count' },
        avgBookingValue: { $avg: '$pricing.finalAmount' },
        confirmedBookings: {
          $sum: { $cond: [{ $eq: ['$status', 'confirmed'] }, 1, 0] }
        },
        cancelledBookings: {
          $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] }
        },
      },
    },
  ]);
};

// Static method to get popular movies by bookings
bookingSchema.statics.getPopularMovies = function(limit = 10, days = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  return this.aggregate([
    {
      $match: {
        createdAt: { $gte: startDate },
        status: { $in: ['confirmed', 'completed'] },
      },
    },
    {
      $group: {
        _id: '$movie',
        totalBookings: { $sum: 1 },
        totalSeats: { $sum: '$seats.count' },
        totalRevenue: { $sum: '$pricing.finalAmount' },
      },
    },
    { $sort: { totalBookings: -1 } },
    { $limit: limit },
    {
      $lookup: {
        from: 'movies',
        localField: '_id',
        foreignField: '_id',
        as: 'movieDetails',
      },
    },
    { $unwind: '$movieDetails' },
  ]);
};

export default mongoose.model('Booking', bookingSchema);
