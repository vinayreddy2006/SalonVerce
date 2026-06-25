import Review from '../models/Review.js';
import Salon from '../models/Salon.js';
import ErrorResponse from '../utils/errorResponse.js';

// @desc    Get reviews
// @route   GET /api/reviews
// @route   GET /api/salons/:salonId/reviews
// @access  Public
export const getReviews = async (req, res, next) => {
  try {
    let query;

    if (req.params.salonId) {
      query = Review.find({ salon: req.params.salonId });
    } else {
      query = Review.find().populate({
        path: 'salon',
        select: 'name description'
      });
    }

    // Populate user
    query = query.populate({
      path: 'user',
      select: 'name'
    });

    const reviews = await query;

    res.status(200).json({
      success: true,
      count: reviews.length,
      data: reviews
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single review
// @route   GET /api/reviews/:id
// @access  Public
export const getReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id)
      .populate({
        path: 'salon',
        select: 'name description'
      })
      .populate({
        path: 'user',
        select: 'name'
      });

    if (!review) {
      return next(new ErrorResponse(`No review found with the id of ${req.params.id}`, 404));
    }

    res.status(200).json({
      success: true,
      data: review
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Add review
// @route   POST /api/salons/:salonId/reviews
// @access  Private (Customer)
export const addReview = async (req, res, next) => {
  try {
    req.body.salon = req.params.salonId;
    req.body.user = req.user.id;

    const salon = await Salon.findById(req.params.salonId);

    if (!salon) {
      return next(new ErrorResponse(`No salon with the id of ${req.params.salonId}`, 404));
    }

    const review = await Review.create(req.body);

    res.status(201).json({
      success: true,
      data: review
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update review
// @route   PUT /api/reviews/:id
// @access  Private (Customer, Admin)
export const updateReview = async (req, res, next) => {
  try {
    let review = await Review.findById(req.params.id);

    if (!review) {
      return next(new ErrorResponse(`No review with the id of ${req.params.id}`, 404));
    }

    // Make sure review belongs to user or user is admin
    if (review.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return next(new ErrorResponse(`Not authorized to update review`, 401));
    }

    review = await Review.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: review
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete review
// @route   DELETE /api/reviews/:id
// @access  Private (Customer, Admin)
export const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return next(new ErrorResponse(`No review with the id of ${req.params.id}`, 404));
    }

    // Make sure review belongs to user or user is admin
    if (review.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return next(new ErrorResponse(`Not authorized to delete review`, 401));
    }

    await review.deleteOne();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (err) {
    next(err);
  }
};
