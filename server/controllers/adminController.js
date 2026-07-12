const User = require('../models/User');
const Profile = require('../models/Profile');
const Assessment = require('../models/Assessment');
const AssessmentResult = require('../models/AssessmentResult');
const CareerReport = require('../models/CareerReport');
const Job = require('../models/Job');
const Company = require('../models/Company');
const College = require('../models/College');
const Certification = require('../models/Certification');
const ActivityLog = require('../models/ActivityLog');
const Notification = require('../models/Notification');
const { createError, paginateResponse } = require('../utils/helpers');
const { sendBulkNotifications } = require('../services/notificationService');

// @desc    Get admin dashboard stats
// @route   GET /api/admin/stats
// @access  Private/Admin
const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalStudents,
      totalAssessments,
      totalJobs,
      totalCompanies,
      totalColleges,
      totalCertifications,
      totalCareerReports,
      recentUsers,
      recentActivity,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'student' }),
      Assessment.countDocuments({ isActive: true }),
      Job.countDocuments({ isActive: true }),
      Company.countDocuments({ isActive: true }),
      College.countDocuments({ isActive: true }),
      Certification.countDocuments({ isActive: true }),
      CareerReport.countDocuments(),
      User.find().sort({ createdAt: -1 }).limit(5).select('name email role createdAt'),
      ActivityLog.find().sort({ createdAt: -1 }).limit(10).populate('user', 'name email'),
    ]);

    // Monthly user registrations (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyRegistrations = await User.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { $month: '$createdAt' },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id': 1 } },
    ]);

    res.status(200).json({
      success: true,
      data: {
        stats: {
          totalUsers,
          totalStudents,
          totalAssessments,
          totalJobs,
          totalCompanies,
          totalColleges,
          totalCertifications,
          totalCareerReports,
        },
        recentUsers,
        recentActivity,
        monthlyRegistrations,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
const getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, role, search, isActive } = req.query;
    const query = {};

    if (role) query.role = role;
    if (isActive !== undefined) query.isActive = isActive === 'true';
    if (search) query.$or = [
      { name: new RegExp(search, 'i') },
      { email: new RegExp(search, 'i') },
    ];

    const skip = (page - 1) * limit;
    const [users, total] = await Promise.all([
      User.find(query).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)),
      User.countDocuments(query),
    ]);

    res.status(200).json({ success: true, data: paginateResponse(users, total, page, limit) });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single user (admin)
// @route   GET /api/admin/users/:id
// @access  Private/Admin
const getUser = async (req, res, next) => {
  try {
    const [user, profile] = await Promise.all([
      User.findById(req.params.id),
      Profile.findOne({ user: req.params.id }),
    ]);
    if (!user) return next(createError(404, 'User not found'));
    res.status(200).json({ success: true, data: { user, profile } });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user (admin)
// @route   PUT /api/admin/users/:id
// @access  Private/Admin
const updateUser = async (req, res, next) => {
  try {
    const { name, email, role, isActive } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, email, role, isActive },
      { new: true, runValidators: true }
    );
    if (!user) return next(createError(404, 'User not found'));
    res.status(200).json({ success: true, message: 'User updated', data: { user } });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete user (admin)
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
const deleteUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return next(createError(400, 'You cannot delete your own account.'));
    }
    await User.findByIdAndDelete(req.params.id);
    await Profile.findOneAndDelete({ user: req.params.id });
    res.status(200).json({ success: true, message: 'User deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle user active status
// @route   PUT /api/admin/users/:id/toggle-status
// @access  Private/Admin
const toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return next(createError(404, 'User not found'));

    user.isActive = !user.isActive;
    await user.save({ validateBeforeSave: false });

    res.status(200).json({
      success: true,
      message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`,
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Send bulk notification to all users
// @route   POST /api/admin/notifications/broadcast
// @access  Private/Admin
const broadcastNotification = async (req, res, next) => {
  try {
    const { title, message, type = 'system', role } = req.body;
    if (!title || !message) return next(createError(400, 'Title and message are required'));

    const query = { isActive: true };
    if (role) query.role = role;

    const users = await User.find(query).select('_id');
    const userIds = users.map((u) => u._id);

    await sendBulkNotifications(userIds, { title, message, type });

    res.status(200).json({
      success: true,
      message: `Notification sent to ${userIds.length} users`,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get analytics data
// @route   GET /api/admin/analytics
// @access  Private/Admin
const getAnalytics = async (req, res, next) => {
  try {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const [
      usersByRole,
      assessmentsByCategory,
      careerReportsByMonth,
      topSkills,
      activityByType,
    ] = await Promise.all([
      User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
      AssessmentResult.aggregate([
        { $lookup: { from: 'assessments', localField: 'assessment', foreignField: '_id', as: 'assessmentData' } },
        { $unwind: '$assessmentData' },
        { $group: { _id: '$assessmentData.category', count: { $sum: 1 }, avgScore: { $avg: '$percentage' } } },
      ]),
      CareerReport.aggregate([
        { $match: { createdAt: { $gte: thirtyDaysAgo } } },
        {
          $group: {
            _id: { $dayOfMonth: '$createdAt' },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Profile.aggregate([
        { $unwind: '$skills.programmingLanguages' },
        { $group: { _id: '$skills.programmingLanguages', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
      ActivityLog.aggregate([
        { $match: { createdAt: { $gte: thirtyDaysAgo } } },
        { $group: { _id: '$type', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
    ]);

    res.status(200).json({
      success: true,
      data: {
        usersByRole,
        assessmentsByCategory,
        careerReportsByMonth,
        topSkills,
        activityByType,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Export data
// @route   GET /api/admin/export/:type
// @access  Private/Admin
const exportData = async (req, res, next) => {
  try {
    const { type } = req.params;
    let data;

    switch (type) {
      case 'users':
        data = await User.find().select('-password').lean();
        break;
      case 'assessments':
        data = await AssessmentResult.find().populate('user', 'name email').populate('assessment', 'title').lean();
        break;
      case 'careers':
        data = await CareerReport.find().populate('user', 'name email').lean();
        break;
      default:
        return next(createError(400, 'Invalid export type'));
    }

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename=${type}-export-${Date.now()}.json`);
    res.status(200).json({ success: true, data, exportedAt: new Date(), count: data.length });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  getAllUsers,
  getUser,
  updateUser,
  deleteUser,
  toggleUserStatus,
  broadcastNotification,
  getAnalytics,
  exportData,
};
