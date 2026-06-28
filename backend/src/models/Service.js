import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema({
  salon: {
    type: mongoose.Schema.ObjectId,
    ref: 'Salon',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Please add a service name'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Please add a description']
  },
  category: {
    type: String,
    required: [true, 'Please add a category'],
    enum: ['Haircut', 'Hair Styling', 'Coloring', 'Makeup', 'Facial', 'Nails', 'Massage', 'Waxing', 'Grooming', 'Hair Spa', 'Beard Styling', 'Pedicure', 'Bridal Makeup', 'Other', 'Hair', 'Skincare', 'Spa']
  },
  price: {
    type: Number,
    required: [true, 'Please add a price']
  },
  duration: {
    type: Number, // in minutes
    required: [true, 'Please add a duration in minutes']
  },
  image: {
    type: String,
    default: 'no-photo.jpg'
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

export default mongoose.model('Service', serviceSchema);
