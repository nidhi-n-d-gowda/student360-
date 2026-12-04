const express = require('express');
const { body } = require('express-validator');
const {
  getMentors,
  getMyMentor,
  createMentor,
  updateMentor,
  addMentorAnnouncement,
  deleteMentor,
} = require('../controllers/mentorController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const validateRequest = require('../middleware/validateMiddleware');
const { ROLES } = require('../config/constants');

const router = express.Router();
router.use(protect);

router.get('/my-mentor', getMyMentor);

router
  .route('/')
  .get(getMentors)
  .post(
    authorize(ROLES.ADMIN),
    [body('faculty').notEmpty(), body('department').notEmpty()],
    validateRequest,
    createMentor
  );

router.patch(
  '/:id/announce',
  authorize(ROLES.FACULTY, ROLES.ADMIN),
  [body('title').notEmpty(), body('message').notEmpty()],
  validateRequest,
  addMentorAnnouncement
);

router
  .route('/:id')
  .put(authorize(ROLES.ADMIN), updateMentor)
  .patch(authorize(ROLES.ADMIN), updateMentor)
  .delete(authorize(ROLES.ADMIN), deleteMentor);

module.exports = router;
