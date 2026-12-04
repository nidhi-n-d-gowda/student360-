const express = require('express');
const { body } = require('express-validator');
const {
  getAttendance,
  getAttendanceSummary,
  markAttendance,
  updateAttendance,
  deleteAttendance,
} = require('../controllers/attendanceController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const validateRequest = require('../middleware/validateMiddleware');
const { ROLES } = require('../config/constants');

const router = express.Router();
router.use(protect);

router.get('/summary/:studentId', getAttendanceSummary);

router
  .route('/')
  .get(getAttendance)
  .post(
    authorize(ROLES.FACULTY, ROLES.ADMIN),
    [
      body('student').notEmpty().withMessage('Student ID is required'),
      body('subjectCode').notEmpty().withMessage('Subject code is required'),
      body('subjectName').notEmpty().withMessage('Subject name is required'),
      body('date').isISO8601().withMessage('Valid date is required'),
      body('status').isIn(['present', 'absent']).withMessage('Status must be present or absent'),
      body('semester').isInt({ min: 1, max: 8 }).withMessage('Valid semester is required'),
    ],
    validateRequest,
    markAttendance
  );

router
  .route('/:id')
  .put(authorize(ROLES.FACULTY, ROLES.ADMIN), updateAttendance)
  .patch(authorize(ROLES.FACULTY, ROLES.ADMIN), updateAttendance)
  .delete(authorize(ROLES.ADMIN), deleteAttendance);

module.exports = router;
