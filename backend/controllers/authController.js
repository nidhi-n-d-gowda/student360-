const User = require('../models/User');
const Student = require('../models/Student');
const Faculty = require('../models/Faculty');
const Mentor = require('../models/Mentor');
const ApiError = require('../utils/ApiError');
const { ROLES } = require('../config/constants');
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} = require('../utils/generateTokens');

/**
 * Helper to fetch the role-specific profile linked to a User.
 */
const getLinkedProfile = async (user) => {
  if (user.role === ROLES.STUDENT) {
    return Student.findOne({ user: user._id }).populate({
      path: 'mentor',
      populate: { path: 'faculty', select: 'fullName email phone designation profilePhoto' },
    });
  }
  if (user.role === ROLES.FACULTY) {
    return Faculty.findOne({ user: user._id });
  }
  return null;
};

/**
 * @desc    Register a new user and create linked Student or Faculty profile
 * @route   POST /api/auth/register
 * @access  Public (for demo/setup; Admin can also create accounts via /api/students)
 */
const register = async (req, res, next) => {
  let createdUser = null;
  try {
    const {
      email,
      password,
      role = ROLES.STUDENT,
      usn,
      fullName,
      phone,
      department,
      semester,
      section,
      employeeId,
      designation,
    } = req.body;

    const existingUser = await User.findOne({
      $or: [
        { email: email.toLowerCase() },
        ...(usn ? [{ usn: usn.toUpperCase() }] : []),
      ],
    });

    if (existingUser) {
      return next(new ApiError(400, 'An account with this email or USN already exists.'));
    }

    createdUser = await User.create({
      email,
      password,
      role,
      ...(usn && { usn: usn.toUpperCase() }),
    });

    let profile = null;
    if (role === ROLES.STUDENT) {
      if (!usn || !fullName || !phone || !department || !semester) {
        await User.findByIdAndDelete(createdUser._id);
        return next(
          new ApiError(400, 'Student registration requires usn, fullName, phone, department, and semester.')
        );
      }
      profile = await Student.create({
        user: createdUser._id,
        fullName,
        usn: usn.toUpperCase(),
        email: createdUser.email,
        phone,
        department,
        semester,
        section: section || 'A',
      });
    } else if (role === ROLES.FACULTY) {
      if (!employeeId || !fullName || !department) {
        await User.findByIdAndDelete(createdUser._id);
        return next(
          new ApiError(400, 'Faculty registration requires employeeId, fullName, and department.')
        );
      }
      profile = await Faculty.create({
        user: createdUser._id,
        fullName,
        employeeId: employeeId.toUpperCase(),
        email: createdUser.email,
        phone: phone || '',
        department,
        designation: designation || 'Assistant Professor',
      });
    }

    const accessToken = generateAccessToken(createdUser);
    const refreshToken = generateRefreshToken(createdUser);

    createdUser.refreshToken = refreshToken;
    await createdUser.save({ validateBeforeSave: false });

    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: {
          id: createdUser._id,
          email: createdUser.email,
          usn: createdUser.usn,
          role: createdUser.role,
        },
        profile,
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    if (createdUser?._id) {
      await User.findByIdAndDelete(createdUser._id).catch(() => {});
    }
    return next(error);
  }
};

/**
 * @desc    Login using USN or email and password
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = async (req, res, next) => {
  try {
    const { identifier, email, usn, password } = req.body;
    const loginId = (identifier || email || usn || '').trim();

    if (!loginId || !password) {
      return next(new ApiError(400, 'Please provide USN/email and password.'));
    }

    const user = await User.findOne({
      $or: [
        { email: loginId.toLowerCase() },
        { usn: loginId.toUpperCase() },
      ],
    }).select('+password');

    if (!user || !(await user.comparePassword(password))) {
      return next(new ApiError(401, 'Invalid credentials.'));
    }

    if (!user.isActive) {
      return next(new ApiError(403, 'Account is deactivated. Contact administration.'));
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    const profile = await getLinkedProfile(user);

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user._id,
          email: user.email,
          usn: user.usn,
          role: user.role,
        },
        profile,
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Issue new access & refresh tokens using a valid refresh token
 * @route   POST /api/auth/refresh
 * @access  Public (requires valid refreshToken)
 */
const refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return next(new ApiError(400, 'Refresh token is required.'));
    }

    const decoded = verifyRefreshToken(refreshToken);
    const user = await User.findById(decoded.id).select('+refreshToken');

    if (!user || !user.isActive || user.refreshToken !== refreshToken) {
      return next(new ApiError(401, 'Invalid or revoked refresh token.'));
    }

    const newAccessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);

    user.refreshToken = newRefreshToken;
    await user.save({ validateBeforeSave: false });

    return res.status(200).json({
      success: true,
      data: {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Logout user by clearing stored refresh token
 * @route   POST /api/auth/logout
 * @access  Private
 */
const logout = async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { refreshToken: null });
    return res.status(200).json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get current authenticated user and linked profile
 * @route   GET /api/auth/me
 * @access  Private
 */
const getMe = async (req, res, next) => {
  try {
    const profile = await getLinkedProfile(req.user);
    return res.status(200).json({
      success: true,
      data: {
        user: {
          id: req.user._id,
          email: req.user.email,
          usn: req.user.usn,
          role: req.user.role,
        },
        profile,
      },
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  register,
  login,
  refresh,
  logout,
  getMe,
};
