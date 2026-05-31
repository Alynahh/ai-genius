// src/controllers/authController.js
const bcrypt = require('bcryptjs');
const {
  findUserByEmail,
  findUserById,
  addRefreshToken,
  hasRefreshToken,
  removeRefreshToken,
} = require('../models/db');
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} = require('../config/jwt');

// Cookie options for the refresh token
const COOKIE_OPTIONS = {
  httpOnly: true,           // JS cannot access this cookie
  secure: process.env.NODE_ENV === 'production', // HTTPS only in prod
  sameSite: 'strict',       // CSRF protection
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in ms
};

/**
 * POST /api/auth/login
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // 1. Validate input
    if (!email || !password) {
      return res.status(400).json({
        status: 'error',
        message: 'Email and password are required.',
      });
    }

    // 2. Find user
    const user = findUserByEmail(email);
    if (!user) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid credentials.',
      });
    }

    // 3. Verify password
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid credentials.',
      });
    }

    // 4. Build JWT payload (NO sensitive fields)
    const payload = { id: user.id, email: user.email, role: user.role };

    // 5. Sign tokens
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    // 6. Whitelist refresh token
    addRefreshToken(refreshToken);

    // 7. Send refresh token as httpOnly cookie
    res.cookie('refreshToken', refreshToken, COOKIE_OPTIONS);

    // 8. Return access token in response body
    return res.status(200).json({
      status: 'success',
      message: 'Logged in successfully.',
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/auth/refresh
 * Reads refresh token from httpOnly cookie, issues new access token
 */
const refresh = (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken;

    if (!token) {
      return res.status(401).json({
        status: 'error',
        message: 'No refresh token found. Please log in.',
      });
    }

    // Verify it's in our whitelist
    if (!hasRefreshToken(token)) {
      return res.status(403).json({
        status: 'error',
        message: 'Refresh token is invalid or has been revoked.',
      });
    }

    // Verify signature & expiry
    const decoded = verifyRefreshToken(token);

    // Confirm user still exists
    const user = findUserById(decoded.id);
    if (!user) {
      return res.status(403).json({
        status: 'error',
        message: 'User no longer exists.',
      });
    }

    // Issue new access token
    const newAccessToken = signAccessToken({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    return res.status(200).json({
      status: 'success',
      message: 'Access token refreshed successfully.',
      accessToken: newAccessToken,
    });
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(403).json({
        status: 'error',
        code: 'REFRESH_TOKEN_EXPIRED',
        message: 'Refresh token has expired. Please log in again.',
      });
    }
    return res.status(403).json({
      status: 'error',
      message: 'Invalid refresh token.',
    });
  }
};

/**
 * POST /api/auth/logout
 * Revokes refresh token and clears cookie
 */
const logout = (req, res) => {
  const token = req.cookies?.refreshToken;
  if (token) {
    removeRefreshToken(token);
  }
  res.clearCookie('refreshToken', COOKIE_OPTIONS);
  return res.status(200).json({
    status: 'success',
    message: 'Logged out successfully.',
  });
};

module.exports = { login, refresh, logout };
