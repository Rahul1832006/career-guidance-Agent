const express = require('express');
const router = express.Router();
const {
  analyzeResume, getResumeAnalysis,
  saveBuiltResume, getBuiltResume, updateTemplate, getUserResumes,
} = require('../controllers/resumeController');
const { protect } = require('../middleware/auth');
const { uploadResume } = require('../middleware/upload');
const { uploadLimiter } = require('../middleware/rateLimiter');

router.use(protect);

router.get('/', getUserResumes);
router.post('/analyze', uploadLimiter, uploadResume.single('resume'), analyzeResume);
router.get('/analysis', getResumeAnalysis);
router.post('/builder', saveBuiltResume);
router.get('/builder', getBuiltResume);
router.put('/template', updateTemplate);

module.exports = router;
