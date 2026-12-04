const Result = require('../models/Result');
const Student = require('../models/Student');
const Faculty = require('../models/Faculty');
const ApiError = require('../utils/ApiError');
const { ROLES } = require('../config/constants');

/**
 * @desc    Get academic results
 * @route   GET /api/results
 * @access  Private
 */
const getResults = async (req, res, next) => {
  try {
    const { studentId, semester } = req.query;
    const filter = {};

    if (req.user.role === ROLES.STUDENT) {
      const student = await Student.findOne({ user: req.user._id });
      if (!student) return next(new ApiError(404, 'Student profile not found'));
      filter.student = student._id;
    } else if (studentId) {
      filter.student = studentId;
    }

    if (semester) filter.semester = Number(semester);

    const results = await Result.find(filter)
      .populate('student', 'fullName usn department semester section')
      .populate('updatedBy', 'fullName employeeId')
      .sort({ semester: 1 });

    return res.status(200).json({
      success: true,
      data: results,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Create semester result
 * @route   POST /api/results
 * @access  Private (Faculty, Admin)
 */
const createResult = async (req, res, next) => {
  try {
    const faculty = await Faculty.findOne({ user: req.user._id });
    const result = await Result.create({
      ...req.body,
      updatedBy: faculty ? faculty._id : null,
    });

    return res.status(201).json({
      success: true,
      message: 'Result created successfully',
      data: result,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Update semester result / internal marks (PUT / PATCH)
 * @route   PUT/PATCH /api/results/:id
 * @access  Private (Faculty, Admin)
 */
const updateResult = async (req, res, next) => {
  try {
    const faculty = await Faculty.findOne({ user: req.user._id });
    const result = await Result.findByIdAndUpdate(
      req.params.id,
      { ...req.body, ...(faculty && { updatedBy: faculty._id }) },
      { new: true, runValidators: true }
    );
    if (!result) return next(new ApiError(404, 'Result record not found'));

    return res.status(200).json({
      success: true,
      message: 'Result updated successfully',
      data: result,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Delete result record
 * @route   DELETE /api/results/:id
 * @access  Private (Admin)
 */
const deleteResult = async (req, res, next) => {
  try {
    const result = await Result.findByIdAndDelete(req.params.id);
    if (!result) return next(new ApiError(404, 'Result record not found'));
    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getResults,
  createResult,
  updateResult,
  deleteResult,
};
