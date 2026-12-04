const express = require('express');
const { body } = require('express-validator');
const {
  getLeaveRequests,
  createLeaveRequest,
  updateLeaveStatus,
  deleteLeaveRequest,
} = require('../controllers/leaveController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const validateRequest = require('../middleware/validateMiddleware');
const { ROLES } = require('../config/constants');

const router = express.Router();
router.use(protect);

router
  .route('/')
  .get(getLeaveRequests)
  .post(
    authorize(ROLES.STUDENT),
    [
      body('fromDate').isISO8601().withMessage('Valid fromDate is required'),
      body('toDate').isISO8601().withMessage('Valid toDate is required'),
      body('reason').notEmpty().withMessage('Reason is required'),
    ],
    validateRequest,
    createLeaveRequest
  );

router.patch(
  '/:id/status',
  authorize(ROLES.FACULTY, ROLES.ADMIN),
  [body('status').isIn(['approved', 'rejected']).withMessage('Status must be approved or rejected')],
  validateRequest,
  updateLeaveStatus
);

router.delete('/:id', authorize(ROLES.STUDENT, ROLES.ADMIN), deleteLeaveRequest);

module.exports = router;
