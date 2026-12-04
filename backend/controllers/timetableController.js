const Timetable = require('../models/Timetable');
const ApiError = require('../utils/ApiError');

/**
 * @desc    Get timetable entries filtered by department, semester, section, dayOfWeek
 * @route   GET /api/timetable
 * @access  Private
 */
const getTimetable = async (req, res, next) => {
  try {
    const { department, semester, section, dayOfWeek } = req.query;
    const filter = {};
    if (department) filter.department = department.toUpperCase();
    if (semester) filter.semester = Number(semester);
    if (section) filter.section = section.toUpperCase();
    if (dayOfWeek) filter.dayOfWeek = dayOfWeek;

    const entries = await Timetable.find(filter)
      .populate('faculty', 'fullName email designation')
      .sort({ dayOfWeek: 1, startTime: 1 });

    return res.status(200).json({
      success: true,
      data: entries,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Create timetable entry
 * @route   POST /api/timetable
 * @access  Private (Admin)
 */
const createTimetableEntry = async (req, res, next) => {
  try {
    const entry = await Timetable.create(req.body);
    const populated = await entry.populate('faculty', 'fullName email designation');
    return res.status(201).json({
      success: true,
      message: 'Timetable entry created',
      data: populated,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Update timetable entry (PUT / PATCH)
 * @route   PUT/PATCH /api/timetable/:id
 * @access  Private (Admin)
 */
const updateTimetableEntry = async (req, res, next) => {
  try {
    const entry = await Timetable.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('faculty', 'fullName email designation');

    if (!entry) return next(new ApiError(404, 'Timetable entry not found'));

    return res.status(200).json({
      success: true,
      message: 'Timetable entry updated',
      data: entry,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Delete timetable entry
 * @route   DELETE /api/timetable/:id
 * @access  Private (Admin)
 */
const deleteTimetableEntry = async (req, res, next) => {
  try {
    const entry = await Timetable.findByIdAndDelete(req.params.id);
    if (!entry) return next(new ApiError(404, 'Timetable entry not found'));
    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getTimetable,
  createTimetableEntry,
  updateTimetableEntry,
  deleteTimetableEntry,
};
