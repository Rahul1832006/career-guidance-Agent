const express = require('express');
const router = express.Router();
const {
  getCompanies, getCompanyRecommendations, getCompany,
  createCompany, updateCompany, deleteCompany,
} = require('../controllers/jobController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/', getCompanies);
router.get('/recommendations', getCompanyRecommendations);
router.get('/:id', getCompany);
router.post('/', authorize('admin'), createCompany);
router.put('/:id', authorize('admin'), updateCompany);
router.delete('/:id', authorize('admin'), deleteCompany);

module.exports = router;
