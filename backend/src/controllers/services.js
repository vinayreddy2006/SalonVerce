import Service from '../models/Service.js';
import Salon from '../models/Salon.js';
import ErrorResponse from '../utils/errorResponse.js';

// @desc    Get services
// @route   GET /api/services
// @route   GET /api/salons/:salonId/services
// @access  Public
export const getServices = async (req, res, next) => {
  try {
    let query;

    if (req.params.salonId) {
      query = Service.find({ salon: req.params.salonId });
    } else {
      query = Service.find().populate({
        path: 'salon',
        select: 'name description'
      });
    }

    const services = await query;

    res.status(200).json({
      success: true,
      count: services.length,
      data: services
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single service
// @route   GET /api/services/:id
// @access  Public
export const getService = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id).populate({
      path: 'salon',
      select: 'name description'
    });

    if (!service) {
      return next(new ErrorResponse(`No service with the id of ${req.params.id}`, 404));
    }

    res.status(200).json({
      success: true,
      data: service
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Add service
// @route   POST /api/salons/:salonId/services
// @access  Private (Owner)
export const addService = async (req, res, next) => {
  try {
    req.body.salon = req.params.salonId;

    const salon = await Salon.findById(req.params.salonId);

    if (!salon) {
      return next(new ErrorResponse(`No salon with the id of ${req.params.salonId}`, 404));
    }

    // Make sure user is salon owner
    if (salon.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return next(new ErrorResponse(`User ${req.user.id} is not authorized to add a service to salon ${salon._id}`, 401));
    }

    const service = await Service.create(req.body);

    res.status(201).json({
      success: true,
      data: service
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update service
// @route   PUT /api/services/:id
// @access  Private (Owner)
export const updateService = async (req, res, next) => {
  try {
    let service = await Service.findById(req.params.id);

    if (!service) {
      return next(new ErrorResponse(`No service with the id of ${req.params.id}`, 404));
    }

    // Make sure user is salon owner
    const salon = await Salon.findById(service.salon);
    if (salon.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return next(new ErrorResponse(`User ${req.user.id} is not authorized to update service ${service._id}`, 401));
    }

    service = await Service.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: service
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete service
// @route   DELETE /api/services/:id
// @access  Private (Owner)
export const deleteService = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);

    if (!service) {
      return next(new ErrorResponse(`No service with the id of ${req.params.id}`, 404));
    }

    // Make sure user is salon owner
    const salon = await Salon.findById(service.salon);
    if (salon.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return next(new ErrorResponse(`User ${req.user.id} is not authorized to delete service ${service._id}`, 401));
    }

    await service.deleteOne();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (err) {
    next(err);
  }
};
