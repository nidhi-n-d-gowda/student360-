const express = require('express');
const { body } = require('express-validator');
const {
  getResults,
  createResult,
  updateResult,
  deleteResult,
} = require('../controllers/resultController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const validateRequest = require('../middleware/validateMiddleware');
const { ROLES } = require('../config/constants');

const router = express.Router();
router.use(protect);

router
  .route('/')
  .get(getResults)
  .post(
    authorize(ROLES.FACULTY, ROLES.ADMIN),
    [
      body('student').notEmpty(),
      body('semester').isInt({ min: 1, max: 8 }),
      body('subjects').isArray({ min: 1 }).withMessage('At least one subject is required'),
    ],
    validateRequest,
    createResult
  );

router
  .route('/:id')
  .put(authorize(ROLES.FACULTY, ROLES.ADMIN), updateResult)
  .patch(authorize(ROLES.FACULTY, ROLES.ADMIN), updateResult)
  .delete(authorize(ROLES.ADMIN), deleteResult);

module.exports = router;
