const express = require('express');
const router = express.Router();
const {
  getColleges, getCollege, createCollege, updateCollege, deleteCollege,
} = require('../controllers/jobController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/', getColleges);
router.get('/:id', getCollege);
router.post('/', authorize('admin'), createCollege);
router.put('/:id', authorize('admin'), updateCollege);
router.delete('/:id', authorize('admin'), deleteCollege);

module.exports = router;
