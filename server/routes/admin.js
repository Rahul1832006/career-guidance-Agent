const express = require('express');
const router = express.Router();
const {
  getDashboardStats, getAllUsers, getUser, updateUser, deleteUser,
  toggleUserStatus, broadcastNotification, getAnalytics, exportData,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));

router.get('/stats', getDashboardStats);
router.get('/analytics', getAnalytics);
router.get('/users', getAllUsers);
router.get('/users/:id', getUser);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);
router.put('/users/:id/toggle-status', toggleUserStatus);
router.post('/notifications/broadcast', broadcastNotification);
router.get('/export/:type', exportData);

module.exports = router;
