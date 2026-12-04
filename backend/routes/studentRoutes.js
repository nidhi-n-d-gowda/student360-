const express = require('express');
const { body } = require('express-validator');
const {
  getAllStudents,
  getStudentById,
  createStudent,
  updateStudent,
  patchStudent,
  deleteStudent,
} = require('../controllers/studentController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const validateRequest = require('../middleware/validateMiddleware');
const { ROLES } = require('../config/constants');

const router = express.Router();

const studentFullValidation = [
  body('fullName').notEmpty().withMessage('Full name is required'),
  body('usn').notEmpty().withMessage('USN is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('phone').notEmpty().withMessage('Phone number is required'),
  body('department').notEmpty().withMessage('Department is required'),
  body('semester')
    .isInt({ min: 1, max: 8 })
    .withMessage('Semester must be between 1 and 8'),
];

router.use(protect);

router
  .route('/')
  .get(getAllStudents)
  .post(authorize(ROLES.ADMIN), studentFullValidation, validateRequest, createStudent);

router
  .route('/:id')
  .get(getStudentById)
  .put(authorize(ROLES.ADMIN), studentFullValidation, validateRequest, updateStudent)
  .patch(authorize(ROLES.ADMIN, ROLES.STUDENT), patchStudent)
  .delete(authorize(ROLES.ADMIN), deleteStudent);

module.exports = router;
