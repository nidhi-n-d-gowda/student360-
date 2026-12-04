const ROLES = Object.freeze({
  STUDENT: 'student',
  FACULTY: 'faculty',
  ADMIN: 'admin',
});

const MIN_ATTENDANCE_PERCENT = Number(process.env.MIN_ATTENDANCE_PERCENT) || 75;

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

module.exports = {
  ROLES,
  MIN_ATTENDANCE_PERCENT,
  DEFAULT_PAGE,
  DEFAULT_LIMIT,
  MAX_LIMIT,
};
