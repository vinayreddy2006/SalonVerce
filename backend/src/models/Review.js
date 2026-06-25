import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
  salon: {
    type: mongoose.Schema.ObjectId,
    ref: 'Salon',
    required: true
  },
  user: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  rating: {
    type: Number,
    min: 1,
    max: 5,
    required: [true, 'Please add a rating between 1 and 5']
  },
  comment: {
    type: String,
    required: [true, 'Please add a comment']
  }
}, {
  timestamps: true
});

// Prevent user from submitting more than one review per salon
reviewSchema.index({ salon: 1, user: 1 }, { unique: true });

// Static method to get avg rating and save
reviewSchema.statics.getAverageRating = async function(salonId) {
  const obj = await this.aggregate([
    {
      $match: { salon: salonId }
    },
    {
      $group: {
        _id: '$salon',
        averageRating: { $avg: '$rating' },
        totalReviews: { $sum: 1 }
      }
    }
  ]);

  try {
    if (obj[0]) {
      await this.model('Salon').findByIdAndUpdate(salonId, {
        averageRating: Math.round(obj[0].averageRating * 10) / 10,
        totalReviews: obj[0].totalReviews
      });
    } else {
      await this.model('Salon').findByIdAndUpdate(salonId, {
        averageRating: 0,
        totalReviews: 0
      });
    }
  } catch (err) {
    console.error(err);
  }
};

// Call getAverageRating after save
reviewSchema.post('save', function() {
  this.constructor.getAverageRating(this.salon);
});

// Call getAverageRating after remove
reviewSchema.post('remove', function() {
  this.constructor.getAverageRating(this.salon);
});

export default mongoose.model('Review', reviewSchema);
