const express = require('express');
const router = express.Router();
const {
  getCertifications, getCertificationRecommendations,
  createCertification, updateCertification, deleteCertification,
} = require('../controllers/jobController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/', getCertifications);
router.get('/recommendations', getCertificationRecommendations);
router.post('/', authorize('admin'), createCertification);
router.put('/:id', authorize('admin'), updateCertification);
router.delete('/:id', authorize('admin'), deleteCertification);

module.exports = router;
