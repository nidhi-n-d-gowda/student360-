const express = require('express');
const { body } = require('express-validator');
const {
  getFees,
  createFee,
  updateFee,
  recordFeePayment,
  deleteFee,
} = require('../controllers/feeController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const validateRequest = require('../middleware/validateMiddleware');
const { ROLES } = require('../config/constants');

const router = express.Router();
router.use(protect);

router
  .route('/')
  .get(getFees)
  .post(
    authorize(ROLES.ADMIN),
    [
      body('student').notEmpty(),
      body('academicYear').notEmpty(),
      body('semester').isInt({ min: 1, max: 8 }),
      body('totalFee').isNumeric(),
      body('dueDate').isISO8601(),
    ],
    validateRequest,
    createFee
  );

router.patch(
  '/:id/payment',
  authorize(ROLES.ADMIN),
  [body('amount').isFloat({ gt: 0 }).withMessage('Valid payment amount is required')],
  validateRequest,
  recordFeePayment
);

router
  .route('/:id')
  .put(authorize(ROLES.ADMIN), updateFee)
  .patch(authorize(ROLES.ADMIN), updateFee)
  .delete(authorize(ROLES.ADMIN), deleteFee);

module.exports = router;
