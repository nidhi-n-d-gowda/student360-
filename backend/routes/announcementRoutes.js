const express = require('express');
const { body } = require('express-validator');
const {
  getAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
} = require('../controllers/announcementController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const validateRequest = require('../middleware/validateMiddleware');
const { ROLES } = require('../config/constants');

const router = express.Router();
router.use(protect);

router
  .route('/')
  .get(getAnnouncements)
  .post(
    authorize(ROLES.ADMIN, ROLES.FACULTY),
    [body('title').notEmpty(), body('message').notEmpty()],
    validateRequest,
    createAnnouncement
  );

router
  .route('/:id')
  .put(authorize(ROLES.ADMIN, ROLES.FACULTY), updateAnnouncement)
  .patch(authorize(ROLES.ADMIN, ROLES.FACULTY), updateAnnouncement)
  .delete(authorize(ROLES.ADMIN, ROLES.FACULTY), deleteAnnouncement);

module.exports = router;
