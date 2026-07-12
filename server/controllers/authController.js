const crypto = require('crypto');
const User = require('../models/User');
const Profile = require('../models/Profile');
const ActivityLog = require('../models/ActivityLog');
const { createError, sendTokenResponse, hashString } = require('../utils/helpers');
const { sendEmail, emailTemplates } = require('../config/mailer');
const { sendNotification } = require('../services/notificationService');

// @desc    Register user
// @route   POST /api/auth/signup
// @access  Public
const signup = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return next(createError(400, 'An account with this email already exists.'));
    }

    // Create user
    const user = await User.create({ name, email, password });

    // Create default profile
    await Profile.create({ user: user._id });

    // Generate email verification token
    const verificationToken = user.generateEmailVerificationToken();
    await user.save({ validateBeforeSave: false });

    // Send verification email
    const verificationUrl = `${process.env.CLIENT_URL}/verify-email/${verificationToken}`;
    const emailContent = emailTemplates.verifyEmail(name, verificationUrl);

    try {
      await sendEmail({
        to: email,
        subject: emailContent.subject,
        html: emailContent.html,
      });
    } catch (emailErr) {
      console.error('Verification email failed:', emailErr.message);
      user.emailVerificationToken = undefined;
      user.emailVerificationExpires = undefined;
      await user.save({ validateBeforeSave: false });
    }

    // Log activity
    await ActivityLog.create({
      user: user._id,
      action: 'Account Created',
      description: 'User registered successfully',
      type: 'login',
      ipAddress: req.ip,
    });

    res.status(201).json({
      success: true,
      message: 'Account created successfully. Please check your email to verify your account.',
      data: {
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          isEmailVerified: user.isEmailVerified,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify email
// @route   GET /api/auth/verify-email/:token
// @access  Public
const verifyEmail = async (req, res, next) => {
  try {
    const hashedToken = hashString(req.params.token);

    const user = await User.findOne({
      emailVerificationToken: hashedToken,
      emailVerificationExpires: { $gt: Date.now() },
    });

    if (!user) {
      return next(createError(400, 'Email verification token is invalid or has expired.'));
    }

    user.isEmailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;
    await user.save({ validateBeforeSave: false });

    // Send welcome email
    const welcomeContent = emailTemplates.welcomeEmail(user.name);
    await sendEmail({ to: user.email, subject: welcomeContent.subject, html: welcomeContent.html }).catch(() => {});

    // Send welcome notification
    await sendNotification({
      userId: user._id,
      title: 'Welcome to Career Guidance Agent! 🎉',
      message: 'Your email has been verified. Start your career journey now!',
      type: 'system',
      link: '/dashboard',
    });

    sendTokenResponse(user, 200, res, 'Email verified successfully. Welcome!');
  } catch (error) {
    next(error);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res, next) => {
  try {
    const { email, password, rememberMe } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return next(createError(401, 'Invalid email or password.'));
    }

    if (!user.isActive) {
      return next(createError(401, 'Your account has been deactivated. Please contact support.'));
    }

    const isPasswordCorrect = await user.comparePassword(password);
    if (!isPasswordCorrect) {
      return next(createError(401, 'Invalid email or password.'));
    }

    // Update last login
    user.lastLogin = new Date();
    user.loginCount = (user.loginCount || 0) + 1;
    user.rememberMe = rememberMe || false;
    await user.save({ validateBeforeSave: false });

    // Log activity
    await ActivityLog.create({
      user: user._id,
      action: 'Login',
      description: 'User logged in successfully',
      type: 'login',
      ipAddress: req.ip,
    });

    sendTokenResponse(user, 200, res, 'Login successful');
  } catch (error) {
    next(error);
  }
};

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
const logout = async (req, res, next) => {
  try {
    await ActivityLog.create({
      user: req.user._id,
      action: 'Logout',
      description: 'User logged out',
      type: 'logout',
      ipAddress: req.ip,
    });

    res.cookie('token', '', { expires: new Date(0), httpOnly: true });
    res.status(200).json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    res.status(200).json({ success: true, data: { user } });
  } catch (error) {
    next(error);
  }
};

// @desc    Forgot password
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      // Return success even if user not found (security)
      return res.status(200).json({
        success: true,
        message: 'If an account with that email exists, a password reset link has been sent.',
      });
    }

    const resetToken = user.generatePasswordResetToken();
    await user.save({ validateBeforeSave: false });

    const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;
    const emailContent = emailTemplates.resetPassword(user.name, resetUrl);

    try {
      await sendEmail({ to: user.email, subject: emailContent.subject, html: emailContent.html });
      res.status(200).json({
        success: true,
        message: 'Password reset link has been sent to your email.',
      });
    } catch (emailError) {
      user.passwordResetToken = undefined;
      user.passwordResetExpires = undefined;
      await user.save({ validateBeforeSave: false });
      return next(createError(500, 'Email could not be sent. Please try again.'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Reset password
// @route   PUT /api/auth/reset-password/:token
// @access  Public
const resetPassword = async (req, res, next) => {
  try {
    const hashedToken = hashString(req.params.token);

    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: Date.now() },
    });

    if (!user) {
      return next(createError(400, 'Password reset token is invalid or has expired.'));
    }

    user.password = req.body.password;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    await ActivityLog.create({
      user: user._id,
      action: 'Password Reset',
      description: 'User reset password',
      type: 'login',
      ipAddress: req.ip,
    });

    sendTokenResponse(user, 200, res, 'Password reset successful');
  } catch (error) {
    next(error);
  }
};

// @desc    Change password
// @route   PUT /api/auth/change-password
// @access  Private
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id).select('+password');
    const isMatch = await user.comparePassword(currentPassword);

    if (!isMatch) {
      return next(createError(400, 'Current password is incorrect.'));
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({ success: true, message: 'Password changed successfully.' });
  } catch (error) {
    next(error);
  }
};

// @desc    Resend verification email
// @route   POST /api/auth/resend-verification
// @access  Public
const resendVerificationEmail = async (req, res, next) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(200).json({ success: true, message: 'If that account exists, a verification email has been sent.' });
    }

    if (user.isEmailVerified) {
      return next(createError(400, 'Email is already verified.'));
    }

    const verificationToken = user.generateEmailVerificationToken();
    await user.save({ validateBeforeSave: false });

    const verificationUrl = `${process.env.CLIENT_URL}/verify-email/${verificationToken}`;
    const emailContent = emailTemplates.verifyEmail(user.name, verificationUrl);

    await sendEmail({ to: email, subject: emailContent.subject, html: emailContent.html });

    res.status(200).json({ success: true, message: 'Verification email has been resent.' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  signup,
  verifyEmail,
  login,
  logout,
  getMe,
  forgotPassword,
  resetPassword,
  changePassword,
  resendVerificationEmail,
};
