const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Announcement title is required'],
      trim: true,
    },
    message: {
      type: String,
      required: [true, 'Announcement message is required'],
      trim: true,
    },
    category: {
      type: String,
      enum: ['college', 'department', 'exam', 'event', 'academic_calendar'],
      default: 'college',
    },
    targetRole: {
      type: String,
      enum: ['all', 'student', 'faculty'],
      default: 'all',
    },
    department: {
      type: String,
      uppercase: true,
      trim: true,
      default: 'ALL',
    },
    isPinned: {
      type: Boolean,
      default: false,
    },
    eventDate: {
      type: Date,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Announcement', announcementSchema);
