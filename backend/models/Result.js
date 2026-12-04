const mongoose = require('mongoose');

const subjectResultSchema = new mongoose.Schema(
  {
    subjectCode: { type: String, required: true, uppercase: true, trim: true },
    subjectName: { type: String, required: true, trim: true },
    internalMarks: { type: Number, default: 0, min: 0, max: 50 },
    assignmentMarks: { type: Number, default: 0, min: 0, max: 20 },
    examMarks: { type: Number, default: 0, min: 0, max: 100 },
    credits: { type: Number, default: 4, min: 1, max: 6 },
    grade: { type: String, uppercase: true, trim: true, default: 'A' },
  },
  { _id: false }
);

const resultSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    semester: {
      type: Number,
      required: [true, 'Semester is required'],
      min: 1,
      max: 8,
    },
    academicYear: {
      type: String,
      trim: true,
      default: '2025-2026',
    },
    subjects: [subjectResultSchema],
    sgpa: {
      type: Number,
      default: 0,
      min: 0,
      max: 10,
    },
    cgpa: {
      type: Number,
      default: 0,
      min: 0,
      max: 10,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Faculty',
      default: null,
    },
  },
  { timestamps: true }
);

resultSchema.index({ student: 1, semester: 1 }, { unique: true });

module.exports = mongoose.model('Result', resultSchema);
