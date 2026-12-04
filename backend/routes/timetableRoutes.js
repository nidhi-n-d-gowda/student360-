const express = require('express');
const { body } = require('express-validator');
const {
  getTimetable,
  createTimetableEntry,
  updateTimetableEntry,
  deleteTimetableEntry,
} = require('../controllers/timetableController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const validateRequest = require('../middleware/validateMiddleware');
const { ROLES } = require('../config/constants');

const router = express.Router();
router.use(protect);

router
  .route('/')
  .get(getTimetable)
  .post(
    authorize(ROLES.ADMIN),
    [
      body('department').notEmpty(),
      body('semester').isInt({ min: 1, max: 8 }),
      body('dayOfWeek').isIn(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']),
      body('subjectCode').notEmpty(),
      body('subjectName').notEmpty(),
      body('faculty').notEmpty(),
      body('classroom').notEmpty(),
      body('startTime').notEmpty(),
      body('endTime').notEmpty(),
    ],
    validateRequest,
    createTimetableEntry
  );

router
  .route('/:id')
  .put(authorize(ROLES.ADMIN), updateTimetableEntry)
  .patch(authorize(ROLES.ADMIN), updateTimetableEntry)
  .delete(authorize(ROLES.ADMIN), deleteTimetableEntry);

module.exports = router;
