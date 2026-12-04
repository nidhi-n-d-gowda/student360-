const Mentor = require('../models/Mentor');
const Student = require('../models/Student');
const Faculty = require('../models/Faculty');
const ApiError = require('../utils/ApiError');
const { ROLES } = require('../config/constants');

/**
 * @desc    Get all mentors
 * @route   GET /api/mentors
 * @access  Private
 */
const getMentors = async (req, res, next) => {
  try {
    const mentors = await Mentor.find()
      .populate('faculty', 'fullName employeeId email phone department designation profilePhoto')
      .populate('assignedStudents', 'fullName usn department semester section email phone');

    return res.status(200).json({ success: true, data: mentors });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get current user's mentor (for Student) or mentor profile (for Faculty)
 * @route   GET /api/mentors/my-mentor
 * @access  Private
 */
const getMyMentor = async (req, res, next) => {
  try {
    if (req.user.role === ROLES.STUDENT) {
      const student = await Student.findOne({ user: req.user._id });
      if (!student || !student.mentor) {
        return res.status(200).json({ success: true, data: null });
      }
      const mentor = await Mentor.findById(student.mentor)
        .populate('faculty', 'fullName employeeId email phone department designation profilePhoto')
        .populate('assignedStudents', 'fullName usn department semester section');
      return res.status(200).json({ success: true, data: mentor });
    }

    if (req.user.role === ROLES.FACULTY) {
      const faculty = await Faculty.findOne({ user: req.user._id });
      if (!faculty) return res.status(200).json({ success: true, data: null });
      const mentor = await Mentor.findOne({ faculty: faculty._id })
        .populate('faculty', 'fullName employeeId email phone department designation profilePhoto')
        .populate('assignedStudents', 'fullName usn department semester section email phone');
      return res.status(200).json({ success: true, data: mentor });
    }

    return res.status(200).json({ success: true, data: null });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Create mentor profile
 * @route   POST /api/mentors
 * @access  Private (Admin)
 */
const createMentor = async (req, res, next) => {
  try {
    const mentor = await Mentor.create(req.body);
    return res.status(201).json({
      success: true,
      message: 'Mentor created successfully',
      data: mentor,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Update mentor profile (PUT / PATCH)
 * @route   PUT/PATCH /api/mentors/:id
 * @access  Private (Admin)
 */
const updateMentor = async (req, res, next) => {
  try {
    const mentor = await Mentor.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!mentor) return next(new ApiError(404, 'Mentor not found'));
    return res.status(200).json({
      success: true,
      message: 'Mentor updated successfully',
      data: mentor,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Add a mentor announcement
 * @route   PATCH /api/mentors/:id/announce
 * @access  Private (Faculty, Admin)
 */
const addMentorAnnouncement = async (req, res, next) => {
  try {
    const { title, message } = req.body;
    const mentor = await Mentor.findById(req.params.id);
    if (!mentor) return next(new ApiError(404, 'Mentor not found'));

    mentor.announcements.unshift({ title, message });
    await mentor.save();

    return res.status(200).json({
      success: true,
      message: 'Mentor announcement posted',
      data: mentor,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Delete mentor profile
 * @route   DELETE /api/mentors/:id
 * @access  Private (Admin)
 */
const deleteMentor = async (req, res, next) => {
  try {
    const mentor = await Mentor.findByIdAndDelete(req.params.id);
    if (!mentor) return next(new ApiError(404, 'Mentor not found'));
    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getMentors,
  getMyMentor,
  createMentor,
  updateMentor,
  addMentorAnnouncement,
  deleteMentor,
};
