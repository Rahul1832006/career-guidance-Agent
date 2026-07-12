const express = require('express');
const router = express.Router();
const {
  signup, verifyEmail, login, logout, getMe,
  forgotPassword, resetPassword, changePassword, resendVerificationEmail,
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiter');
const { authValidators } = require('../utils/validators');
const validate = require('../middleware/validate');

router.post('/signup', authLimiter, authValidators.signup, validate, signup);
router.get('/verify-email/:token', verifyEmail);
router.post('/login', authLimiter, authValidators.login, validate, login);
router.post('/logout', protect, logout);
router.get('/me', protect, getMe);
router.post('/forgot-password', authLimiter, authValidators.forgotPassword, validate, forgotPassword);
router.put('/reset-password/:token', authLimiter, authValidators.resetPassword, validate, resetPassword);
router.put('/change-password', protect, authValidators.changePassword, validate, changePassword);
router.post('/resend-verification', authLimiter, resendVerificationEmail);

module.exports = router;
