const User = require('../models/User');
const Faculty = require('../models/Faculty');
const ApiError = require('../utils/ApiError');
const { ROLES } = require('../config/constants');
const { parsePaginationAndSort, formatPaginatedResponse } = require('../utils/apiFeatures');

/**
 * @desc    Get all faculty with pagination, search, and department filter
 * @route   GET /api/faculty
 * @access  Private
 */
const getAllFaculty = async (req, res, next) => {
  try {
    const { search, department } = req.query;
    const { page, limit, skip, sort } = parsePaginationAndSort(req.query, [
      'createdAt',
      'fullName',
      'employeeId',
    ]);

    const filter = {};
    if (department) filter.department = department.toUpperCase();
    if (search) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [{ fullName: regex }, { employeeId: regex }, { email: regex }];
    }

    const [totalRecords, faculty] = await Promise.all([
      Faculty.countDocuments(filter),
      Faculty.find(filter).sort(sort).skip(skip).limit(limit),
    ]);

    return res.status(200).json(
      formatPaginatedResponse({
        data: faculty,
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
 * @desc    Get single faculty by ID
 * @route   GET /api/faculty/:id
 * @access  Private
 */
const getFacultyById = async (req, res, next) => {
  try {
    const faculty = await Faculty.findById(req.params.id);
    if (!faculty) {
      return next(new ApiError(404, 'Faculty not found'));
    }
    return res.status(200).json({ success: true, data: faculty });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Create new faculty member (and linked User)
 * @route   POST /api/faculty
 * @access  Private (Admin)
 */
const createFaculty = async (req, res, next) => {
  let createdUser = null;
  try {
    const {
      fullName,
      employeeId,
      email,
      phone,
      department,
      designation,
      subjects,
      profilePhoto,
      password,
    } = req.body;

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return next(new ApiError(400, 'A user with this email already exists'));
    }

    createdUser = await User.create({
      email,
      password: password || process.env.SEED_DEMO_PASSWORD || 'Demo@1234',
      role: ROLES.FACULTY,
    });

    const faculty = await Faculty.create({
      user: createdUser._id,
      fullName,
      employeeId: employeeId.toUpperCase(),
      email: createdUser.email,
      phone: phone || '',
      department,
      designation: designation || 'Assistant Professor',
      subjects: Array.isArray(subjects) ? subjects : [],
      profilePhoto: profilePhoto || '',
    });

    return res.status(201).json({
      success: true,
      message: 'Faculty created successfully',
      data: faculty,
    });
  } catch (error) {
    if (createdUser?._id) {
      await User.findByIdAndDelete(createdUser._id).catch(() => {});
    }
    return next(error);
  }
};

/**
 * @desc    Replace faculty record
 * @route   PUT /api/faculty/:id
 * @access  Private (Admin)
 */
const updateFaculty = async (req, res, next) => {
  try {
    const faculty = await Faculty.findById(req.params.id);
    if (!faculty) {
      return next(new ApiError(404, 'Faculty not found'));
    }

    const { fullName, employeeId, email, phone, department, designation, subjects, profilePhoto } =
      req.body;

    faculty.fullName = fullName;
    faculty.employeeId = employeeId.toUpperCase();
    faculty.email = email.toLowerCase();
    faculty.phone = phone || '';
    faculty.department = department.toUpperCase();
    faculty.designation = designation || 'Assistant Professor';
    faculty.subjects = Array.isArray(subjects) ? subjects : [];
    faculty.profilePhoto = profilePhoto || '';

    await faculty.save();
    await User.findByIdAndUpdate(faculty.user, { email: faculty.email });

    return res.status(200).json({
      success: true,
      message: 'Faculty updated successfully',
      data: faculty,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Partially update faculty record
 * @route   PATCH /api/faculty/:id
 * @access  Private (Admin)
 */
const patchFaculty = async (req, res, next) => {
  try {
    const faculty = await Faculty.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!faculty) {
      return next(new ApiError(404, 'Faculty not found'));
    }
    return res.status(200).json({
      success: true,
      message: 'Faculty updated successfully',
      data: faculty,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Delete faculty and linked user
 * @route   DELETE /api/faculty/:id
 * @access  Private (Admin)
 */
const deleteFaculty = async (req, res, next) => {
  try {
    const faculty = await Faculty.findById(req.params.id);
    if (!faculty) {
      return next(new ApiError(404, 'Faculty not found'));
    }

    await User.findByIdAndDelete(faculty.user);
    await faculty.deleteOne();

    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getAllFaculty,
  getFacultyById,
  createFaculty,
  updateFaculty,
  patchFaculty,
  deleteFaculty,
};
