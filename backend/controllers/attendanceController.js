const Attendance = require('../models/Attendance');
const Student = require('../models/Student');
const Faculty = require('../models/Faculty');
const ApiError = require('../utils/ApiError');
const { ROLES, MIN_ATTENDANCE_PERCENT } = require('../config/constants');
const { parsePaginationAndSort, formatPaginatedResponse } = require('../utils/apiFeatures');

/**
 * @desc    Get attendance records with filtering & pagination
 * @route   GET /api/attendance
 * @access  Private
 */
const getAttendance = async (req, res, next) => {
  try {
    const { studentId, subjectCode, semester, section, status } = req.query;
    const { page, limit, skip, sort } = parsePaginationAndSort(req.query, ['date', 'createdAt', 'subjectCode']);

    const filter = {};
    if (req.user.role === ROLES.STUDENT) {
      const student = await Student.findOne({ user: req.user._id });
      if (!student) return next(new ApiError(404, 'Student profile not found'));
      filter.student = student._id;
    } else if (studentId) {
      filter.student = studentId;
    }

    if (subjectCode) filter.subjectCode = subjectCode.toUpperCase();
    if (semester) filter.semester = Number(semester);
    if (section) filter.section = section.toUpperCase();
    if (status) filter.status = status;

    const [totalRecords, records] = await Promise.all([
      Attendance.countDocuments(filter),
      Attendance.find(filter)
        .populate('student', 'fullName usn department semester section')
        .populate('markedBy', 'fullName employeeId')
        .sort(sort.date ? sort : { date: -1 })
        .skip(skip)
        .limit(limit),
    ]);

    return res.status(200).json(
      formatPaginatedResponse({ data: records, totalRecords, page, limit })
    );
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get attendance summary (overall %, subject-wise %, monthly chart, warning flag)
 * @route   GET /api/attendance/summary/:studentId
 * @access  Private
 */
const getAttendanceSummary = async (req, res, next) => {
  try {
    const { studentId } = req.params;
    const student = await Student.findById(studentId);
    if (!student) return next(new ApiError(404, 'Student not found'));

    if (
      req.user.role === ROLES.STUDENT &&
      student.user.toString() !== req.user._id.toString()
    ) {
      return next(new ApiError(403, 'Not authorized to view another student attendance summary'));
    }

    const records = await Attendance.find({ student: student._id }).sort({ date: 1 });

    const totalClasses = records.length;
    const presentClasses = records.filter((r) => r.status === 'present').length;
    const overallPercentage =
      totalClasses > 0 ? Math.round((presentClasses / totalClasses) * 1000) / 10 : 0;

    // Subject-wise breakdown
    const subjectMap = new Map();
    const monthMap = new Map();

    records.forEach((rec) => {
      // Subject
      const subKey = rec.subjectCode;
      if (!subjectMap.has(subKey)) {
        subjectMap.set(subKey, {
          subjectCode: rec.subjectCode,
          subjectName: rec.subjectName,
          total: 0,
          present: 0,
          absent: 0,
        });
      }
      const sub = subjectMap.get(subKey);
      sub.total += 1;
      if (rec.status === 'present') sub.present += 1;
      else sub.absent += 1;

      // Monthly
      const d = new Date(rec.date);
      const monthKey = d.toLocaleString('en-US', { month: 'short', year: 'numeric' });
      if (!monthMap.has(monthKey)) {
        monthMap.set(monthKey, { month: monthKey, total: 0, present: 0 });
      }
      const m = monthMap.get(monthKey);
      m.total += 1;
      if (rec.status === 'present') m.present += 1;
    });

    const subjectWise = Array.from(subjectMap.values()).map((s) => ({
      ...s,
      percentage: s.total > 0 ? Math.round((s.present / s.total) * 1000) / 10 : 0,
    }));

    const monthlyTrend = Array.from(monthMap.values()).map((m) => ({
      month: m.month,
      present: m.present,
      total: m.total,
      percentage: m.total > 0 ? Math.round((m.present / m.total) * 1000) / 10 : 0,
    }));

    return res.status(200).json({
      success: true,
      data: {
        studentId: student._id,
        overallPercentage,
        totalClasses,
        presentClasses,
        absentClasses: totalClasses - presentClasses,
        minRequiredPercentage: MIN_ATTENDANCE_PERCENT,
        belowRequirement: totalClasses > 0 && overallPercentage < MIN_ATTENDANCE_PERCENT,
        subjectWise,
        monthlyTrend,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Mark attendance for a student
 * @route   POST /api/attendance
 * @access  Private (Faculty, Admin)
 */
const markAttendance = async (req, res, next) => {
  try {
    const { student, subjectCode, subjectName, date, status, semester, section } = req.body;
    const faculty = await Faculty.findOne({ user: req.user._id });

    const record = await Attendance.create({
      student,
      subjectCode: subjectCode.toUpperCase(),
      subjectName,
      date: new Date(date),
      status,
      semester,
      section: section || 'A',
      markedBy: faculty ? faculty._id : null,
    });

    return res.status(201).json({
      success: true,
      message: 'Attendance marked successfully',
      data: record,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Update attendance record (PUT / PATCH)
 * @route   PUT/PATCH /api/attendance/:id
 * @access  Private (Faculty, Admin)
 */
const updateAttendance = async (req, res, next) => {
  try {
    const record = await Attendance.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!record) return next(new ApiError(404, 'Attendance record not found'));

    return res.status(200).json({
      success: true,
      message: 'Attendance updated successfully',
      data: record,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Delete attendance record
 * @route   DELETE /api/attendance/:id
 * @access  Private (Admin)
 */
const deleteAttendance = async (req, res, next) => {
  try {
    const record = await Attendance.findByIdAndDelete(req.params.id);
    if (!record) return next(new ApiError(404, 'Attendance record not found'));
    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getAttendance,
  getAttendanceSummary,
  markAttendance,
  updateAttendance,
  deleteAttendance,
};
