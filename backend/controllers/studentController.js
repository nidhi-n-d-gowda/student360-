const User = require('../models/User');
const Student = require('../models/Student');
const Mentor = require('../models/Mentor');
const Attendance = require('../models/Attendance');
const Result = require('../models/Result');
const ApiError = require('../utils/ApiError');
const { ROLES } = require('../config/constants');
const { parsePaginationAndSort, formatPaginatedResponse } = require('../utils/apiFeatures');

/**
 * Helper to enrich student records with attendance % and latest CGPA.
 */
const enrichStudentsWithMetrics = async (students) => {
  const studentIds = students.map((s) => s._id);

  const [attendanceAgg, resultsAgg] = await Promise.all([
    Attendance.aggregate([
      { $match: { student: { $in: studentIds } } },
      {
        $group: {
          _id: '$student',
          total: { $sum: 1 },
          present: {
            $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] },
          },
        },
      },
    ]),
    Result.aggregate([
      { $match: { student: { $in: studentIds } } },
      { $sort: { semester: -1 } },
      {
        $group: {
          _id: '$student',
          latestCgpa: { $first: '$cgpa' },
        },
      },
    ]),
  ]);

  const attMap = new Map(
    attendanceAgg.map((a) => [
      a._id.toString(),
      a.total > 0 ? Math.round((a.present / a.total) * 1000) / 10 : 0,
    ])
  );
  const cgpaMap = new Map(
    resultsAgg.map((r) => [r._id.toString(), r.latestCgpa || 0])
  );

  return students.map((s) => {
    const obj = s.toObject ? s.toObject() : s;
    const idStr = obj._id.toString();
    return {
      ...obj,
      attendancePercentage: attMap.get(idStr) ?? 0,
      cgpa: cgpaMap.get(idStr) ?? 0,
    };
  });
};

/**
 * @desc    Get all students with pagination, search, filtering, and sorting
 * @route   GET /api/students
 * @access  Private (Admin, Faculty, Student[self])
 */
const getAllStudents = async (req, res, next) => {
  try {
    const { search, department, semester, section, sort: sortParam } = req.query;
    const { page, limit, skip, sort } = parsePaginationAndSort(req.query, [
      'createdAt',
      'fullName',
      'usn',
      'semester',
    ]);

    const filter = {};

    if (req.user.role === ROLES.STUDENT) {
      filter.user = req.user._id;
    }

    if (department) filter.department = department.toUpperCase();
    if (semester) filter.semester = Number(semester);
    if (section) filter.section = section.toUpperCase();

    if (search) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [{ fullName: regex }, { usn: regex }, { email: regex }];
    }

    // Handle sorting by computed metrics (marks/attendance) or DB fields
    const isMetricSort =
      sortParam && ['marks', '-marks', 'attendance', '-attendance'].includes(sortParam);

    if (isMetricSort) {
      const allMatching = await Student.find(filter)
        .populate({
          path: 'mentor',
          populate: { path: 'faculty', select: 'fullName email designation' },
        });
      const enriched = await enrichStudentsWithMetrics(allMatching);

      const desc = sortParam.startsWith('-');
      const key = sortParam.replace('-', '') === 'marks' ? 'cgpa' : 'attendancePercentage';
      enriched.sort((a, b) => (desc ? b[key] - a[key] : a[key] - b[key]));

      const paginated = enriched.slice(skip, skip + limit);
      return res.status(200).json(
        formatPaginatedResponse({
          data: paginated,
          totalRecords: enriched.length,
          page,
          limit,
        })
      );
    }

    const [totalRecords, students] = await Promise.all([
      Student.countDocuments(filter),
      Student.find(filter)
        .populate({
          path: 'mentor',
          populate: { path: 'faculty', select: 'fullName email designation' },
        })
        .sort(sort)
        .skip(skip)
        .limit(limit),
    ]);

    const enriched = await enrichStudentsWithMetrics(students);

    return res.status(200).json(
      formatPaginatedResponse({
        data: enriched,
        totalRecords,
        page,
        limit,
      })
    );
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get single student by ID
 * @route   GET /api/students/:id
 * @access  Private
 */
const getStudentById = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id).populate({
      path: 'mentor',
      populate: { path: 'faculty', select: 'fullName email phone designation profilePhoto' },
    });

    if (!student) {
      return next(new ApiError(404, 'Student not found'));
    }

    if (
      req.user.role === ROLES.STUDENT &&
      student.user.toString() !== req.user._id.toString()
    ) {
      return next(new ApiError(403, 'You are not authorized to view another student profile'));
    }

    const [enriched] = await enrichStudentsWithMetrics([student]);

    return res.status(200).json({
      success: true,
      data: enriched,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Create a new student (and linked User account)
 * @route   POST /api/students
 * @access  Private (Admin)
 */
const createStudent = async (req, res, next) => {
  let createdUser = null;
  try {
    const {
      fullName,
      usn,
      email,
      phone,
      dob,
      department,
      semester,
      section,
      address,
      academicYear,
      profilePhoto,
      mentor,
      password,
    } = req.body;

    const existing = await User.findOne({
      $or: [{ email: email.toLowerCase() }, { usn: usn.toUpperCase() }],
    });
    if (existing) {
      return next(new ApiError(400, 'A user with this email or USN already exists'));
    }

    createdUser = await User.create({
      email,
      usn: usn.toUpperCase(),
      password: password || process.env.SEED_DEMO_PASSWORD || 'Demo@1234',
      role: ROLES.STUDENT,
    });

    const student = await Student.create({
      user: createdUser._id,
      fullName,
      usn: usn.toUpperCase(),
      email: createdUser.email,
      phone,
      dob,
      department,
      semester,
      section: section || 'A',
      address: address || '',
      academicYear: academicYear || '2025-2026',
      profilePhoto: profilePhoto || '',
      mentor: mentor || null,
    });

    return res.status(201).json({
      success: true,
      message: 'Student created successfully',
      data: student,
    });
  } catch (error) {
    if (createdUser?._id) {
      await User.findByIdAndDelete(createdUser._id).catch(() => {});
    }
    return next(error);
  }
};

/**
 * @desc    Replace/update complete student record
 * @route   PUT /api/students/:id
 * @access  Private (Admin)
 */
const updateStudent = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return next(new ApiError(404, 'Student not found'));
    }

    const {
      fullName,
      usn,
      email,
      phone,
      dob,
      department,
      semester,
      section,
      address,
      academicYear,
      profilePhoto,
      mentor,
      documents,
    } = req.body;

    student.fullName = fullName;
    student.usn = usn.toUpperCase();
    student.email = email.toLowerCase();
    student.phone = phone;
    student.dob = dob;
    student.department = department.toUpperCase();
    student.semester = semester;
    student.section = (section || 'A').toUpperCase();
    student.address = address || '';
    student.academicYear = academicYear || '2025-2026';
    student.profilePhoto = profilePhoto || '';
    student.mentor = mentor || null;
    if (Array.isArray(documents)) student.documents = documents;

    await student.save();

    await User.findByIdAndUpdate(student.user, {
      email: student.email,
      usn: student.usn,
    });

    return res.status(200).json({
      success: true,
      message: 'Student updated successfully',
      data: student,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Partially update selected student fields
 * @route   PATCH /api/students/:id
 * @access  Private (Admin, or Student for own contact/photo/docs)
 */
const patchStudent = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return next(new ApiError(404, 'Student not found'));
    }

    const isSelfStudent =
      req.user.role === ROLES.STUDENT &&
      student.user.toString() === req.user._id.toString();

    if (req.user.role === ROLES.STUDENT && !isSelfStudent) {
      return next(new ApiError(403, 'You can only update your own profile'));
    }

    const allowedFields = isSelfStudent
      ? ['phone', 'address', 'profilePhoto', 'documents']
      : [
          'fullName',
          'usn',
          'email',
          'phone',
          'dob',
          'department',
          'semester',
          'section',
          'address',
          'academicYear',
          'profilePhoto',
          'mentor',
          'documents',
        ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        student[field] = req.body[field];
      }
    });

    await student.save();

    if (!isSelfStudent && (req.body.email || req.body.usn)) {
      await User.findByIdAndUpdate(student.user, {
        email: student.email,
        usn: student.usn,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Student profile updated successfully',
      data: student,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Delete student and linked user account
 * @route   DELETE /api/students/:id
 * @access  Private (Admin)
 */
const deleteStudent = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return next(new ApiError(404, 'Student not found'));
    }

    await User.findByIdAndDelete(student.user);
    await student.deleteOne();

    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getAllStudents,
  getStudentById,
  createStudent,
  updateStudent,
  patchStudent,
  deleteStudent,
};
