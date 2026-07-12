const express = require('express');
const router = express.Router();
const {
  getAssessments, getAssessment, submitAssessment,
  getResults, getResult, createAssessment, updateAssessment, deleteAssessment,
  generateAIAssessment,
} = require('../controllers/assessmentController');
const { protect, authorize } = require('../middleware/auth');
const { aiLimiter } = require('../middleware/rateLimiter');

router.use(protect);

router.get('/', getAssessments);
router.get('/results', getResults);
router.get('/results/:id', getResult);

// Must be placed before /:id so Express does not treat "generate" as an id
router.post('/generate', aiLimiter, generateAIAssessment);

router.get('/:id', getAssessment);
router.post('/:id/submit', submitAssessment);

// Admin routes
router.post('/', authorize('admin'), createAssessment);
router.put('/:id', authorize('admin'), updateAssessment);
router.delete('/:id', authorize('admin'), deleteAssessment);

module.exports = router;
