const ApiError = require('../utils/ApiError');

/**
 * Restricts route access to users whose role matches one of the allowed roles.
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Authentication required.'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new ApiError(403, `Access denied. Required role: ${allowedRoles.join(' or ')}.`)
      );
    }

    return next();
  };
};

module.exports = { authorize };
