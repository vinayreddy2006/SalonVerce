import Booking from '../models/Booking.js';
import Salon from '../models/Salon.js';
import Service from '../models/Service.js';
import Notification from '../models/Notification.js';
import ErrorResponse from '../utils/errorResponse.js';
import sendEmail from '../utils/sendEmail.js';

// @desc    Get bookings
// @route   GET /api/bookings
// @route   GET /api/salons/:salonId/bookings
// @access  Private
export const getBookings = async (req, res, next) => {
  try {
    let query;

    // For specific salon
    if (req.params.salonId) {
      query = Booking.find({ salon: req.params.salonId });
      // If user is owner, they can see all bookings for their salon
      // handled by authorization middleware? We'll enforce it here.
      const salon = await Salon.findById(req.params.salonId);
      if (salon.owner.toString() !== req.user.id && req.user.role !== 'admin') {
         return next(new ErrorResponse(`User ${req.user.id} is not authorized to view these bookings`, 401));
      }
    } else {
      // If admin, can see all bookings. 
      // If customer, can see only their own bookings
      // If owner, can see bookings for their salons
      if (req.user.role === 'admin') {
        query = Booking.find();
      } else if (req.user.role === 'customer') {
        query = Booking.find({ user: req.user.id });
      } else if (req.user.role === 'owner') {
        const salons = await Salon.find({ owner: req.user.id });
        const salonIds = salons.map(s => s._id);
        query = Booking.find({ salon: { $in: salonIds } });
      }
    }

    query = query.populate({
      path: 'salon',
      select: 'name location'
    }).populate({
      path: 'service',
      select: 'name price'
    }).populate({
      path: 'user',
      select: 'name email phone'
    });

    const bookings = await query.sort('-createdAt');

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single booking
// @route   GET /api/bookings/:id
// @access  Private
export const getBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('salon', 'name owner')
      .populate('service', 'name price')
      .populate('user', 'name email');

    if (!booking) {
      return next(new ErrorResponse(`No booking found with the id of ${req.params.id}`, 404));
    }

    // Make sure user is booking user, salon owner, or admin
    if (
      booking.user._id.toString() !== req.user.id &&
      booking.salon.owner.toString() !== req.user.id &&
      req.user.role !== 'admin'
    ) {
      return next(new ErrorResponse(`Not authorized to view this booking`, 401));
    }

    res.status(200).json({
      success: true,
      data: booking
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Add booking
// @route   POST /api/salons/:salonId/bookings
// @access  Private (Customer)
export const addBooking = async (req, res, next) => {
  try {
    req.body.salon = req.params.salonId;
    req.body.user = req.user.id;

    const salon = await Salon.findById(req.params.salonId);

    if (!salon) {
      return next(new ErrorResponse(`No salon with the id of ${req.params.salonId}`, 404));
    }

    const service = await Service.findById(req.body.service);
    
    if (!service) {
      return next(new ErrorResponse(`No service with the id of ${req.body.service}`, 404));
    }
    
    // Ensure the service belongs to the salon
    if (service.salon.toString() !== req.params.salonId) {
      return next(new ErrorResponse(`Service does not belong to this salon`, 400));
    }
    
    // Assign totalAmount from service price
    req.body.totalAmount = service.price;

    const booking = await Booking.create(req.body);

    // Populate user to get email
    await booking.populate('user', 'email name');

    // Send Confirmation Email
    await sendEmail({
      email: booking.user.email,
      subject: 'Booking Confirmed - SalonVerse',
      html: `<p>Dear ${booking.user.name},</p>
             <p>Your booking for <strong>${service.name}</strong> at <strong>${salon.name}</strong> on <strong>${new Date(booking.date).toLocaleDateString()}</strong> at <strong>${booking.timeSlot}</strong> has been received.</p>
             <p>Thank you for choosing SalonVerse!</p>`
    });

    // Create Notification for Salon Owner
    await Notification.create({
      user: salon.owner,
      title: 'New Booking Received',
      message: `${booking.user.name} has booked ${service.name} on ${new Date(booking.date).toLocaleDateString()} at ${booking.timeSlot}.`,
      type: 'booking',
      link: '/dashboard/owner'
    });

    res.status(201).json({
      success: true,
      data: booking
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update booking status
// @route   PUT /api/bookings/:id
// @access  Private (Owner, Admin)
export const updateBooking = async (req, res, next) => {
  try {
    let booking = await Booking.findById(req.params.id).populate('salon');

    if (!booking) {
      return next(new ErrorResponse(`No booking with the id of ${req.params.id}`, 404));
    }

    // Make sure user is salon owner or admin
    if (booking.salon.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return next(new ErrorResponse(`User ${req.user.id} is not authorized to update this booking`, 401));
    }

    booking = await Booking.findByIdAndUpdate(req.params.id, { status: req.body.status }, {
      new: true,
      runValidators: true
    }).populate('user', 'name email').populate('salon', 'name owner');

    // Notify Customer
    await Notification.create({
      user: booking.user._id,
      title: 'Booking Status Updated',
      message: `Your appointment at ${booking.salon.name} is now ${req.body.status}.`,
      type: 'booking',
      link: '/dashboard/customer'
    });

    res.status(200).json({
      success: true,
      data: booking
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Cancel booking
// @route   PUT /api/bookings/:id/cancel
// @access  Private (Customer, Owner, Admin)
export const cancelBooking = async (req, res, next) => {
  try {
    let booking = await Booking.findById(req.params.id).populate('salon');

    if (!booking) {
      return next(new ErrorResponse(`No booking with the id of ${req.params.id}`, 404));
    }

    // Make sure user is booking user, salon owner or admin
    if (
      booking.user.toString() !== req.user.id &&
      booking.salon.owner.toString() !== req.user.id &&
      req.user.role !== 'admin'
    ) {
      return next(new ErrorResponse(`User ${req.user.id} is not authorized to cancel this booking`, 401));
    }

    booking = await Booking.findByIdAndUpdate(req.params.id, { status: 'Cancelled' }, {
      new: true,
      runValidators: true
    }).populate('user', 'email name').populate('salon', 'name owner');

    // Send Cancellation Email
    await sendEmail({
      email: booking.user.email,
      subject: 'Booking Cancelled - SalonVerse',
      html: `<p>Dear ${booking.user.name},</p>
             <p>Your booking at <strong>${booking.salon.name}</strong> has been cancelled.</p>`
    });

    // Notify Customer
    await Notification.create({
      user: booking.user._id,
      title: 'Booking Cancelled',
      message: `Your booking at ${booking.salon.name} has been cancelled.`,
      type: 'booking',
      link: '/dashboard/customer'
    });

    // Notify Owner
    await Notification.create({
      user: booking.salon.owner,
      title: 'Booking Cancelled',
      message: `A booking for ${booking.user.name} has been cancelled.`,
      type: 'booking',
      link: '/dashboard/owner'
    });

    res.status(200).json({
      success: true,
      data: booking
    });
  } catch (err) {
    next(err);
  }
};
