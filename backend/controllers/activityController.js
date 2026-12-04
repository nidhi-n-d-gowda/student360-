const Activity = require('../models/Activity');
const Student = require('../models/Student');
const ApiError = require('../utils/ApiError');
const { ROLES } = require('../config/constants');

/**
 * @desc    Get activities (students see own; faculty/admin can filter by studentId)
 * @route   GET /api/activities
 * @access  Private
 */
const getActivities = async (req, res, next) => {
  try {
    const { studentId, category, status } = req.query;
    const filter = {};

    if (req.user.role === ROLES.STUDENT) {
      const student = await Student.findOne({ user: req.user._id });
      if (!student) return next(new ApiError(404, 'Student profile not found'));
      filter.student = student._id;
    } else if (studentId) {
      filter.student = studentId;
    }

    if (category) filter.category = category;
    if (status) filter.status = status;

    const activities = await Activity.find(filter)
      .populate('student', 'fullName usn department semester')
      .sort({ date: -1 });

    return res.status(200).json({ success: true, data: activities });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Create activity
 * @route   POST /api/activities
 * @access  Private (Student, Admin)
 */
const createActivity = async (req, res, next) => {
  try {
    let studentId = req.body.student;
    if (req.user.role === ROLES.STUDENT) {
      const student = await Student.findOne({ user: req.user._id });
      if (!student) return next(new ApiError(404, 'Student profile not found'));
      studentId = student._id;
    }

    const activity = await Activity.create({ ...req.body, student: studentId });
    return res.status(201).json({
      success: true,
      message: 'Activity added successfully',
      data: activity,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Update activity (PUT / PATCH)
 * @route   PUT/PATCH /api/activities/:id
 * @access  Private (Owner Student, Admin)
 */
const updateActivity = async (req, res, next) => {
  try {
    const activity = await Activity.findById(req.params.id);
    if (!activity) return next(new ApiError(404, 'Activity not found'));

    if (req.user.role === ROLES.STUDENT) {
      const student = await Student.findOne({ user: req.user._id });
      if (!student || activity.student.toString() !== student._id.toString()) {
        return next(new ApiError(403, 'You can only update your own activities'));
      }
    }

    Object.assign(activity, req.body);
    await activity.save();

    return res.status(200).json({
      success: true,
      message: 'Activity updated successfully',
      data: activity,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Delete activity
 * @route   DELETE /api/activities/:id
 * @access  Private (Owner Student, Admin)
 */
const deleteActivity = async (req, res, next) => {
  try {
    const activity = await Activity.findById(req.params.id);
    if (!activity) return next(new ApiError(404, 'Activity not found'));

    if (req.user.role === ROLES.STUDENT) {
      const student = await Student.findOne({ user: req.user._id });
      if (!student || activity.student.toString() !== student._id.toString()) {
        return next(new ApiError(403, 'You can only delete your own activities'));
      }
    }

    await activity.deleteOne();
    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getActivities,
  createActivity,
  updateActivity,
  deleteActivity,
};
