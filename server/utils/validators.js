const { body, param, query } = require('express-validator');

const authValidators = {
  signup: [
    body('name')
      .trim()
      .notEmpty().withMessage('Name is required')
      .isLength({ min: 2, max: 50 }).withMessage('Name must be between 2 and 50 characters'),
    body('email')
      .trim()
      .notEmpty().withMessage('Email is required')
      .isEmail().withMessage('Please enter a valid email')
      .normalizeEmail(),
    body('password')
      .notEmpty().withMessage('Password is required')
      .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).withMessage(
        'Password must contain at least one uppercase letter, one lowercase letter, and one number'
      ),
    body('confirmPassword')
      .notEmpty().withMessage('Confirm password is required')
      .custom((value, { req }) => {
        if (value !== req.body.password) {
          throw new Error('Passwords do not match');
        }
        return true;
      }),
  ],

  login: [
    body('email')
      .trim()
      .notEmpty().withMessage('Email is required')
      .isEmail().withMessage('Please enter a valid email')
      .normalizeEmail(),
    body('password')
      .notEmpty().withMessage('Password is required'),
  ],

  forgotPassword: [
    body('email')
      .trim()
      .notEmpty().withMessage('Email is required')
      .isEmail().withMessage('Please enter a valid email')
      .normalizeEmail(),
  ],

  resetPassword: [
    body('password')
      .notEmpty().withMessage('Password is required')
      .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).withMessage(
        'Password must contain at least one uppercase letter, one lowercase letter, and one number'
      ),
    body('confirmPassword')
      .notEmpty().withMessage('Confirm password is required')
      .custom((value, { req }) => {
        if (value !== req.body.password) {
          throw new Error('Passwords do not match');
        }
        return true;
      }),
  ],

  changePassword: [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword')
      .notEmpty().withMessage('New password is required')
      .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).withMessage(
        'Password must contain at least one uppercase letter, one lowercase letter, and one number'
      ),
    body('confirmPassword')
      .notEmpty().withMessage('Confirm password is required')
      .custom((value, { req }) => {
        if (value !== req.body.newPassword) {
          throw new Error('Passwords do not match');
        }
        return true;
      }),
  ],
};

const profileValidators = {
  update: [
    body('education.cgpa')
      .optional()
      .isFloat({ min: 0, max: 10 }).withMessage('CGPA must be between 0 and 10'),
    body('phone')
      .optional()
      .matches(/^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/)
      .withMessage('Please enter a valid phone number'),
    body('linkedinUrl')
      .optional()
      .custom((value) => {
        if (value && !value.includes('linkedin.com')) {
          throw new Error('Please enter a valid LinkedIn URL');
        }
        return true;
      }),
    body('githubUrl')
      .optional()
      .custom((value) => {
        if (value && !value.includes('github.com')) {
          throw new Error('Please enter a valid GitHub URL');
        }
        return true;
      }),
  ],
};

const careerValidators = {
  analyze: [
    body('education.degree').notEmpty().withMessage('Degree is required'),
    body('education.department').notEmpty().withMessage('Department is required'),
    body('dreamJob').notEmpty().withMessage('Dream job is required'),
  ],
};

const chatValidators = {
  message: [
    body('message')
      .trim()
      .notEmpty().withMessage('Message is required')
      .isLength({ max: 2000 }).withMessage('Message cannot exceed 2000 characters'),
  ],
};

module.exports = { authValidators, profileValidators, careerValidators, chatValidators };
