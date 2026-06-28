import Salon from '../models/Salon.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import ErrorResponse from '../utils/errorResponse.js';
import sendEmail from '../utils/sendEmail.js';

// @desc    Get all salons (Public - only approved)
// @route   GET /api/salons
// @access  Public
export const getSalons = async (req, res, next) => {
  try {
    let query;

    // Copy req.query
    const reqQuery = { ...req.query };

    // Fields to exclude
    const removeFields = ['select', 'sort', 'page', 'limit', 'search'];
    removeFields.forEach(param => delete reqQuery[param]);

    // Force fetching only approved salons for public route
    reqQuery.status = 'approved';

    // Create query string
    let queryStr = JSON.stringify(reqQuery);

    // Create operators ($gt, $gte, etc)
    queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, match => `$${match}`);

    // Finding resource
    query = Salon.find(JSON.parse(queryStr)).populate('services');

    // Select Fields
    if (req.query.select) {
      const fields = req.query.select.split(',').join(' ');
      query = query.select(fields);
    }

    // Sort
    if (req.query.sort) {
      const sortBy = req.query.sort.split(',').join(' ');
      query = query.sort(sortBy);
    } else {
      query = query.sort('-createdAt');
    }

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 25;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const total = await Salon.countDocuments(JSON.parse(queryStr));

    query = query.skip(startIndex).limit(limit);

    // Executing query
    const salons = await query;

    // Pagination result
    const pagination = {};

    if (endIndex < total) {
      pagination.next = {
        page: page + 1,
        limit
      };
    }

    if (startIndex > 0) {
      pagination.prev = {
        page: page - 1,
        limit
      };
    }

    res.status(200).json({
      success: true,
      count: salons.length,
      pagination,
      data: salons
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single salon
// @route   GET /api/salons/:id
// @access  Public
export const getSalon = async (req, res, next) => {
  try {
    const salon = await Salon.findById(req.params.id).populate('services').populate('reviews');

    if (!salon) {
      return next(new ErrorResponse(`Salon not found with id of ${req.params.id}`, 404));
    }

    res.status(200).json({
      success: true,
      data: salon
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get logged in owner's salons
// @route   GET /api/salons/me
// @access  Private (Owner)
export const getMySalons = async (req, res, next) => {
  try {
    const salons = await Salon.find({ owner: req.user.id }).populate('services');
    
    res.status(200).json({
      success: true,
      count: salons.length,
      data: salons
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Create new salon
// @route   POST /api/salons
// @access  Private (Owner/Admin)
export const createSalon = async (req, res, next) => {
  try {
    // Add user to req.body
    req.body.owner = req.user.id;
    // Ensure default status is pending
    req.body.status = 'pending';

    // Handle JSON fields if sent from FormData
    if (req.body.address && typeof req.body.address === 'string') {
      req.body.address = JSON.parse(req.body.address);
    }
    if (req.body.openingHours && typeof req.body.openingHours === 'string') {
      req.body.openingHours = JSON.parse(req.body.openingHours);
    }

    // Handle Image Uploads
    if (req.files && req.files.length > 0) {
      req.body.images = req.files.map(file => file.path);
    } else {
      req.body.images = ['https://images.unsplash.com/photo-1521590838726-1e1d4d0397ee?q=80&w=800&auto=format&fit=crop'];
    }

    const salon = await Salon.create(req.body);

    // Notify Admin about new salon request
    if (process.env.ADMIN_EMAIL) {
      await sendEmail({
        email: process.env.ADMIN_EMAIL,
        subject: 'New Salon Registration Request',
        html: `<p>A new salon <strong>${salon.name}</strong> has been registered and is waiting for your approval.</p>
               <p>Please log in to the admin dashboard to review.</p>`
      });
    }

    const adminUser = await User.findOne({ role: 'admin' });
    if (adminUser) {
      await Notification.create({
        user: adminUser._id,
        title: 'New Salon Registration',
        message: `${req.user.name} has submitted a new salon "${salon.name}" for approval.`,
        type: 'salon',
        link: '/dashboard/admin'
      });
    }

    res.status(201).json({
      success: true,
      data: salon
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update salon
// @route   PUT /api/salons/:id
// @access  Private (Owner, Admin)
export const updateSalon = async (req, res, next) => {
  try {
    let salon = await Salon.findById(req.params.id);

    if (!salon) {
      return next(new ErrorResponse(`Salon not found with id of ${req.params.id}`, 404));
    }

    // Make sure user is salon owner
    if (salon.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return next(new ErrorResponse(`User ${req.user.id} is not authorized to update this salon`, 401));
    }

    // Handle JSON fields if sent from FormData
    if (req.body.address && typeof req.body.address === 'string') {
      req.body.address = JSON.parse(req.body.address);
    }
    if (req.body.openingHours && typeof req.body.openingHours === 'string') {
      req.body.openingHours = JSON.parse(req.body.openingHours);
    }

    // Handle Image Uploads (Append to existing or replace depending on logic. Let's just append or replace if new ones exist)
    if (req.files && req.files.length > 0) {
      req.body.images = req.files.map(file => file.path);
    }

    salon = await Salon.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: salon
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete salon
// @route   DELETE /api/salons/:id
// @access  Private (Owner, Admin)
export const deleteSalon = async (req, res, next) => {
  try {
    const salon = await Salon.findById(req.params.id);

    if (!salon) {
      return next(new ErrorResponse(`Salon not found with id of ${req.params.id}`, 404));
    }

    // Make sure user is salon owner
    if (salon.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return next(new ErrorResponse(`User ${req.user.id} is not authorized to delete this salon`, 401));
    }

    await salon.deleteOne();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (err) {
    next(err);
  }
};
