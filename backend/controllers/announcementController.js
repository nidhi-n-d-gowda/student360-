const Announcement = require('../models/Announcement');
const ApiError = require('../utils/ApiError');

/**
 * @desc    Get announcements and academic calendar events
 * @route   GET /api/announcements
 * @access  Private
 */
const getAnnouncements = async (req, res, next) => {
  try {
    const { category, department, targetRole } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (department) filter.department = { $in: ['ALL', department.toUpperCase()] };
    if (targetRole) filter.targetRole = { $in: ['all', targetRole] };

    const announcements = await Announcement.find(filter)
      .populate('createdBy', 'email role')
      .sort({ isPinned: -1, createdAt: -1 });

    return res.status(200).json({ success: true, data: announcements });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Create announcement
 * @route   POST /api/announcements
 * @access  Private (Admin, Faculty)
 */
const createAnnouncement = async (req, res, next) => {
  try {
    const announcement = await Announcement.create({
      ...req.body,
      createdBy: req.user._id,
    });
    return res.status(201).json({
      success: true,
      message: 'Announcement created',
      data: announcement,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Update announcement (PUT / PATCH)
 * @route   PUT/PATCH /api/announcements/:id
 * @access  Private (Admin, Faculty)
 */
const updateAnnouncement = async (req, res, next) => {
  try {
    const announcement = await Announcement.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!announcement) return next(new ApiError(404, 'Announcement not found'));
    return res.status(200).json({
      success: true,
      message: 'Announcement updated',
      data: announcement,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Delete announcement
 * @route   DELETE /api/announcements/:id
 * @access  Private (Admin, Faculty)
 */
const deleteAnnouncement = async (req, res, next) => {
  try {
    const announcement = await Announcement.findByIdAndDelete(req.params.id);
    if (!announcement) return next(new ApiError(404, 'Announcement not found'));
    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
};
