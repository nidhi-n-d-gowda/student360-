const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Activity title is required'],
      trim: true,
    },
    category: {
      type: String,
      enum: ['hackathon', 'workshop', 'internship', 'technical', 'cultural', 'certification'],
      required: [true, 'Category is required'],
    },
    organizer: {
      type: String,
      required: [true, 'Organizer is required'],
      trim: true,
    },
    date: {
      type: Date,
      required: [true, 'Activity date is required'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    certificateUrl: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['completed', 'ongoing', 'verified'],
      default: 'completed',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Activity', activitySchema);
