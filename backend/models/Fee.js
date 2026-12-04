const mongoose = require('mongoose');

const feeSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    academicYear: {
      type: String,
      required: [true, 'Academic year is required'],
      trim: true,
    },
    semester: {
      type: Number,
      required: [true, 'Semester is required'],
      min: 1,
      max: 8,
    },
    totalFee: {
      type: Number,
      required: [true, 'Total fee is required'],
      min: [0, 'Total fee cannot be negative'],
    },
    paidFee: {
      type: Number,
      default: 0,
      min: [0, 'Paid fee cannot be negative'],
    },
    pendingFee: {
      type: Number,
      default: 0,
      min: [0, 'Pending fee cannot be negative'],
    },
    dueDate: {
      type: Date,
      required: [true, 'Due date is required'],
    },
    status: {
      type: String,
      enum: ['paid', 'partial', 'pending', 'overdue'],
      default: 'pending',
    },
    paymentHistory: [
      {
        amount: { type: Number, required: true, min: 1 },
        paymentDate: { type: Date, default: Date.now },
        method: {
          type: String,
          enum: ['UPI', 'NetBanking', 'Card', 'Cash', 'Challan'],
          default: 'UPI',
        },
        transactionId: { type: String, required: true, trim: true },
        remarks: { type: String, trim: true, default: '' },
      },
    ],
  },
  { timestamps: true }
);

feeSchema.pre('save', function computeFeeStatus(next) {
  this.pendingFee = Math.max(0, this.totalFee - this.paidFee);
  if (this.pendingFee === 0) {
    this.status = 'paid';
  } else if (this.dueDate && new Date(this.dueDate) < new Date()) {
    this.status = 'overdue';
  } else if (this.paidFee > 0) {
    this.status = 'partial';
  } else {
    this.status = 'pending';
  }
  next();
});

module.exports = mongoose.model('Fee', feeSchema);
