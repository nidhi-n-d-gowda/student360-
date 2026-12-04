const express = require('express');
const { body } = require('express-validator');
const {
  getAllFaculty,
  getFacultyById,
  createFaculty,
  updateFaculty,
  patchFaculty,
  deleteFaculty,
} = require('../controllers/facultyController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const validateRequest = require('../middleware/validateMiddleware');
const { ROLES } = require('../config/constants');

const router = express.Router();

const facultyValidation = [
  body('fullName').notEmpty().withMessage('Full name is required'),
  body('employeeId').notEmpty().withMessage('Employee ID is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('department').notEmpty().withMessage('Department is required'),
];

router.use(protect);

router
  .route('/')
  .get(getAllFaculty)
  .post(authorize(ROLES.ADMIN), facultyValidation, validateRequest, createFaculty);

router
  .route('/:id')
  .get(getFacultyById)
  .put(authorize(ROLES.ADMIN), facultyValidation, validateRequest, updateFaculty)
  .patch(authorize(ROLES.ADMIN), patchFaculty)
  .delete(authorize(ROLES.ADMIN), deleteFaculty);

module.exports = router;
