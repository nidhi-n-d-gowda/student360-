const mongoose = require('mongoose');

const mentorSchema = new mongoose.Schema(
  {
    faculty: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Faculty',
      required: true,
      unique: true,
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      uppercase: true,
      trim: true,
    },
    designation: {
      type: String,
      trim: true,
      default: 'Faculty Mentor',
    },
    officeHours: {
      type: String,
      trim: true,
      default: 'Mon - Fri, 3:00 PM - 5:00 PM',
    },
    assignedStudents: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
      },
    ],
    announcements: [
      {
        title: { type: String, required: true, trim: true },
        message: { type: String, required: true, trim: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Mentor', mentorSchema);
