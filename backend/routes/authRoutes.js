const express = require('express');
const { body } = require('express-validator');
const {
  register,
  login,
  refresh,
  logout,
  getMe,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');
const { ROLES } = require('../config/constants');

const router = express.Router();

router.post(
  '/register',
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters'),
    body('role')
      .optional()
      .isIn(Object.values(ROLES))
      .withMessage('Role must be student, faculty, or admin'),
  ],
  validateRequest,
  register
);

router.post(
  '/login',
  [body('password').notEmpty().withMessage('Password is required')],
  validateRequest,
  login
);

router.post(
  '/refresh',
  [body('refreshToken').notEmpty().withMessage('Refresh token is required')],
  validateRequest,
  refresh
);

router.post('/logout', protect, logout);
router.get('/me', protect, getMe);

module.exports = router;
