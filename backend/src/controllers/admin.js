import User from '../models/User.js';
import Salon from '../models/Salon.js';
import Booking from '../models/Booking.js';
import Review from '../models/Review.js';
import Notification from '../models/Notification.js';
import ErrorResponse from '../utils/errorResponse.js';
import sendEmail from '../utils/sendEmail.js';

// @desc    Get dashboard stats
// @route   GET /api/admin/stats
// @access  Private (Admin)
export const getStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'customer' });
    const totalOwners = await User.countDocuments({ role: 'owner' });
    const totalSalons = await Salon.countDocuments();
    const pendingSalons = await Salon.countDocuments({ status: 'pending' });
    const approvedSalons = await Salon.countDocuments({ status: 'approved' });
    const totalBookings = await Booking.countDocuments();
    
    // Get today's bookings
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);
    
    const bookingsToday = await Booking.countDocuments({
      createdAt: { $gte: startOfToday, $lte: endOfToday }
    });

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalOwners,
        totalSalons,
        pendingSalons,
        approvedSalons,
        totalBookings,
        bookingsToday
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (Admin)
export const getUsers = async (req, res, next) => {
  try {
    const users = await User.find();
    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Block or Unblock user
// @route   PUT /api/admin/users/:id/block
// @access  Private (Admin)
export const toggleBlockUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return next(new ErrorResponse('User not found', 404));
    }
    
    user.isBlocked = !user.isBlocked;
    await user.save();

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin)
export const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return next(new ErrorResponse('User not found', 404));
    }
    
    await user.deleteOne();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update salon status (Approve/Reject)
// @route   PUT /api/admin/salons/:id/status
// @access  Private (Admin)
export const updateSalonStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    
    if (!['approved', 'rejected'].includes(status)) {
      return next(new ErrorResponse('Invalid status', 400));
    }

    const salon = await Salon.findById(req.params.id).populate('owner', 'email name');
    
    if (!salon) {
      return next(new ErrorResponse('Salon not found', 404));
    }

    salon.status = status;
    await salon.save();

    // Send email to owner
    await sendEmail({
      email: salon.owner.email,
      subject: `Salon Registration ${status.toUpperCase()} - SalonVerse`,
      html: `<p>Dear ${salon.owner.name},</p>
             <p>Your salon <strong>${salon.name}</strong> has been <strong>${status}</strong> by the administrator.</p>`
    });

    // Notify Salon Owner
    await Notification.create({
      user: salon.owner._id,
      title: `Salon Registration ${status === 'approved' ? 'Approved' : 'Rejected'}`,
      message: `Your salon ${salon.name} has been ${status}.`,
      type: 'salon',
      link: '/dashboard/owner'
    });

    res.status(200).json({
      success: true,
      data: salon
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all salons (including pending for admin)
// @route   GET /api/admin/salons
// @access  Private (Admin)
export const getAllSalons = async (req, res, next) => {
  try {
    const salons = await Salon.find().populate('owner', 'name email');
    res.status(200).json({
      success: true,
      count: salons.length,
      data: salons
    });
  } catch (err) {
    next(err);
  }
};
