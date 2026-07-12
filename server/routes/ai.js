const express = require('express');
const router = express.Router();
const {
  generateCareerRecommendation, getCareerReports, getCareerReport,
  generateRoadmap, getRoadmaps, getRoadmap, updateTaskCompletion,
  analyzeSkillGap, getSkillGaps,
  generateInterview, getCollegeRecommendations, getMotivation,
} = require('../controllers/aiController');
const { protect } = require('../middleware/auth');
const { aiLimiter } = require('../middleware/rateLimiter');
const { careerValidators } = require('../utils/validators');
const validate = require('../middleware/validate');

router.use(protect);

// Career recommendations
router.post('/career-recommendation', aiLimiter, careerValidators.analyze, validate, generateCareerRecommendation);
router.get('/career-reports', getCareerReports);
router.get('/career-reports/:id', getCareerReport);

// Roadmaps
router.post('/roadmap', aiLimiter, generateRoadmap);
router.get('/roadmaps', getRoadmaps);
router.get('/roadmaps/:id', getRoadmap);
router.put('/roadmaps/:id/tasks/:taskId', updateTaskCompletion);

// Skill gap
router.post('/skill-gap', aiLimiter, analyzeSkillGap);
router.get('/skill-gaps', getSkillGaps);

// Interview
router.post('/interview', aiLimiter, generateInterview);

// College recommendations
router.post('/college-recommendations', aiLimiter, getCollegeRecommendations);

// Motivation
router.get('/motivation', getMotivation);

module.exports = router;
