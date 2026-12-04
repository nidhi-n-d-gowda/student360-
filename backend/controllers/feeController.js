const Fee = require('../models/Fee');
const Student = require('../models/Student');
const ApiError = require('../utils/ApiError');
const { ROLES } = require('../config/constants');

/**
 * @desc    Get fee records
 * @route   GET /api/fees
 * @access  Private
 */
const getFees = async (req, res, next) => {
  try {
    const { studentId, status, semester } = req.query;
    const filter = {};

    if (req.user.role === ROLES.STUDENT) {
      const student = await Student.findOne({ user: req.user._id });
      if (!student) return next(new ApiError(404, 'Student profile not found'));
      filter.student = student._id;
    } else if (studentId) {
      filter.student = studentId;
    }

    if (status) filter.status = status;
    if (semester) filter.semester = Number(semester);

    const fees = await Fee.find(filter)
      .populate('student', 'fullName usn department semester section')
      .sort({ semester: -1 });

    return res.status(200).json({
      success: true,
      data: fees,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Create fee record
 * @route   POST /api/fees
 * @access  Private (Admin)
 */
const createFee = async (req, res, next) => {
  try {
    const fee = await Fee.create(req.body);
    return res.status(201).json({
      success: true,
      message: 'Fee record created',
      data: fee,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Update fee record (PUT / PATCH)
 * @route   PUT/PATCH /api/fees/:id
 * @access  Private (Admin)
 */
const updateFee = async (req, res, next) => {
  try {
    const fee = await Fee.findById(req.params.id);
    if (!fee) return next(new ApiError(404, 'Fee record not found'));

    Object.assign(fee, req.body);
    await fee.save();

    return res.status(200).json({
      success: true,
      message: 'Fee record updated',
      data: fee,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Record a fee payment
 * @route   PATCH /api/fees/:id/payment
 * @access  Private (Admin)
 */
const recordFeePayment = async (req, res, next) => {
  try {
    const { amount, method = 'UPI', transactionId, remarks = '' } = req.body;
    const fee = await Fee.findById(req.params.id);
    if (!fee) return next(new ApiError(404, 'Fee record not found'));

    const payAmount = Number(amount);
    if (payAmount <= 0 || payAmount > fee.pendingFee) {
      return next(new ApiError(400, `Payment amount must be between 1 and ${fee.pendingFee}`));
    }

    fee.paidFee += payAmount;
    fee.paymentHistory.push({
      amount: payAmount,
      method,
      transactionId: transactionId || `TXN${Date.now()}`,
      remarks,
    });

    await fee.save();

    return res.status(200).json({
      success: true,
      message: 'Payment recorded successfully',
      data: fee,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Delete fee record
 * @route   DELETE /api/fees/:id
 * @access  Private (Admin)
 */
const deleteFee = async (req, res, next) => {
  try {
    const fee = await Fee.findByIdAndDelete(req.params.id);
    if (!fee) return next(new ApiError(404, 'Fee record not found'));
    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getFees,
  createFee,
  updateFee,
  recordFeePayment,
  deleteFee,
};
