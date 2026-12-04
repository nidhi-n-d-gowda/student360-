const express = require('express');
const { body } = require('express-validator');
const {
  getActivities,
  createActivity,
  updateActivity,
  deleteActivity,
} = require('../controllers/activityController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const validateRequest = require('../middleware/validateMiddleware');
const { ROLES } = require('../config/constants');

const router = express.Router();
router.use(protect);

router
  .route('/')
  .get(getActivities)
  .post(
    authorize(ROLES.STUDENT, ROLES.ADMIN),
    [
      body('title').notEmpty().withMessage('Title is required'),
      body('category').isIn(['hackathon', 'workshop', 'internship', 'technical', 'cultural', 'certification']),
      body('organizer').notEmpty().withMessage('Organizer is required'),
      body('date').isISO8601().withMessage('Valid date is required'),
    ],
    validateRequest,
    createActivity
  );

router
  .route('/:id')
  .put(authorize(ROLES.STUDENT, ROLES.ADMIN), updateActivity)
  .patch(authorize(ROLES.STUDENT, ROLES.ADMIN), updateActivity)
  .delete(authorize(ROLES.STUDENT, ROLES.ADMIN), deleteActivity);

module.exports = router;
