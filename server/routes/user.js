const express = require('express');
const router = express.Router();
const {
  getUserProfile, updateUser, updateProfile, uploadAvatar,
  addGoal, updateGoal, deleteGoal, saveCareer, getActivityLog, getDashboardStats,
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const { uploadAvatar: uploadAvatarMiddleware } = require('../middleware/upload');
const { profileValidators } = require('../utils/validators');
const validate = require('../middleware/validate');

router.use(protect);

router.get('/profile', getUserProfile);
router.put('/update', updateUser);
router.put('/profile', profileValidators.update, validate, updateProfile);
router.post('/avatar', uploadAvatarMiddleware.single('avatar'), uploadAvatar);
router.get('/dashboard-stats', getDashboardStats);
router.get('/activity', getActivityLog);
router.post('/goals', addGoal);
router.put('/goals/:goalId', updateGoal);
router.delete('/goals/:goalId', deleteGoal);
router.post('/saved-careers', saveCareer);

module.exports = router;
