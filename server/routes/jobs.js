const express = require('express');
const router = express.Router();
const {
  getJobs, getJobRecommendations, getJob, createJob, updateJob, deleteJob,
} = require('../controllers/jobController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/', getJobs);
router.get('/recommendations', getJobRecommendations);
router.get('/:id', getJob);
router.post('/', authorize('admin'), createJob);
router.put('/:id', authorize('admin'), updateJob);
router.delete('/:id', authorize('admin'), deleteJob);

module.exports = router;
