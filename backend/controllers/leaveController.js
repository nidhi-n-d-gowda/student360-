const LeaveRequest = require('../models/LeaveRequest');
const Student = require('../models/Student');
const ApiError = require('../utils/ApiError');
const { ROLES } = require('../config/constants');

/**
 * @desc    Get leave requests
 * @route   GET /api/leaves
 * @access  Private
 */
const getLeaveRequests = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = {};

    if (req.user.role === ROLES.STUDENT) {
      const student = await Student.findOne({ user: req.user._id });
      if (!student) return next(new ApiError(404, 'Student profile not found'));
      filter.student = student._id;
    }

    if (status) filter.status = status;

    const leaves = await LeaveRequest.find(filter)
      .populate('student', 'fullName usn department semester section')
      .populate('reviewedBy', 'email role')
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, data: leaves });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Apply for leave
 * @route   POST /api/leaves
 * @access  Private (Student)
 */
const createLeaveRequest = async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return next(new ApiError(404, 'Student profile not found'));

    const { leaveType, fromDate, toDate, reason } = req.body;
    const leave = await LeaveRequest.create({
      student: student._id,
      leaveType,
      fromDate,
      toDate,
      reason,
    });

    return res.status(201).json({
      success: true,
      message: 'Leave application submitted',
      data: leave,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Approve or reject leave request
 * @route   PATCH /api/leaves/:id/status
 * @access  Private (Faculty, Admin)
 */
const updateLeaveStatus = async (req, res, next) => {
  try {
    const { status, remarks = '' } = req.body;
    if (!['approved', 'rejected'].includes(status)) {
      return next(new ApiError(400, 'Status must be approved or rejected'));
    }

    const leave = await LeaveRequest.findByIdAndUpdate(
      req.params.id,
      { status, remarks, reviewedBy: req.user._id },
      { new: true, runValidators: true }
    ).populate('student', 'fullName usn department semester');

    if (!leave) return next(new ApiError(404, 'Leave request not found'));

    return res.status(200).json({
      success: true,
      message: `Leave request ${status}`,
      data: leave,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Delete leave request
 * @route   DELETE /api/leaves/:id
 * @access  Private (Student if pending, Admin)
 */
const deleteLeaveRequest = async (req, res, next) => {
  try {
    const leave = await LeaveRequest.findById(req.params.id);
    if (!leave) return next(new ApiError(404, 'Leave request not found'));

    if (req.user.role === ROLES.STUDENT) {
      const student = await Student.findOne({ user: req.user._id });
      if (!student || leave.student.toString() !== student._id.toString()) {
        return next(new ApiError(403, 'Not authorized to delete this leave request'));
      }
      if (leave.status !== 'pending') {
        return next(new ApiError(400, 'Only pending leave requests can be cancelled'));
      }
    }

    await leave.deleteOne();
    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getLeaveRequests,
  createLeaveRequest,
  updateLeaveStatus,
  deleteLeaveRequest,
};
