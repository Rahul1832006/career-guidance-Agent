const User = require('../models/User');
const Profile = require('../models/Profile');
const ActivityLog = require('../models/ActivityLog');
const { createError } = require('../utils/helpers');
const path = require('path');
const fs = require('fs');

// @desc    Get user profile with all data
// @route   GET /api/user/profile
// @access  Private
const getUserProfile = async (req, res, next) => {
  try {
    const [user, profile] = await Promise.all([
      User.findById(req.user._id),
      Profile.findOne({ user: req.user._id }),
    ]);

    if (!profile) {
      const newProfile = await Profile.create({ user: req.user._id });
      return res.status(200).json({ success: true, data: { user, profile: newProfile } });
    }

    res.status(200).json({ success: true, data: { user, profile } });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user info (name, theme, notifications)
// @route   PUT /api/user/update
// @access  Private
const updateUser = async (req, res, next) => {
  try {
    const allowedFields = ['name', 'theme', 'notificationPreferences'];
    const updateData = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) updateData[field] = req.body[field];
    });

    const user = await User.findByIdAndUpdate(req.user._id, updateData, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({ success: true, message: 'Profile updated successfully', data: { user } });
  } catch (error) {
    next(error);
  }
};

// @desc    Update student profile
// @route   PUT /api/user/profile
// @access  Private
const updateProfile = async (req, res, next) => {
  try {
    const updateData = req.body;

    const profile = await Profile.findOneAndUpdate(
      { user: req.user._id },
      { $set: updateData },
      { new: true, upsert: true, runValidators: true }
    );

    await ActivityLog.create({
      user: req.user._id,
      action: 'Profile Updated',
      description: 'Student profile was updated',
      type: 'profile',
    });

    res.status(200).json({ success: true, message: 'Profile updated successfully', data: { profile } });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload avatar
// @route   POST /api/user/avatar
// @access  Private
const uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      return next(createError(400, 'Please upload an image file.'));
    }

    // Delete old avatar
    const user = await User.findById(req.user._id);
    if (user.avatar && user.avatar.includes('/uploads/')) {
      const oldPath = path.join(__dirname, '..', user.avatar);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }

    const avatarUrl = `/uploads/avatars/${req.file.filename}`;
    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { avatar: avatarUrl },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Avatar uploaded successfully',
      data: { avatar: avatarUrl, user: updatedUser },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add goal
// @route   POST /api/user/goals
// @access  Private
const addGoal = async (req, res, next) => {
  try {
    const { title, description, targetDate } = req.body;
    if (!title) return next(createError(400, 'Goal title is required'));

    const profile = await Profile.findOneAndUpdate(
      { user: req.user._id },
      { $push: { goals: { title, description, targetDate } } },
      { new: true, upsert: true }
    );

    res.status(201).json({ success: true, message: 'Goal added', data: { goals: profile.goals } });
  } catch (error) {
    next(error);
  }
};

// @desc    Update goal status
// @route   PUT /api/user/goals/:goalId
// @access  Private
const updateGoal = async (req, res, next) => {
  try {
    const { status, title, description, targetDate } = req.body;

    const profile = await Profile.findOne({ user: req.user._id });
    if (!profile) return next(createError(404, 'Profile not found'));

    const goal = profile.goals.id(req.params.goalId);
    if (!goal) return next(createError(404, 'Goal not found'));

    if (status) goal.status = status;
    if (title) goal.title = title;
    if (description) goal.description = description;
    if (targetDate) goal.targetDate = targetDate;

    await profile.save();
    res.status(200).json({ success: true, message: 'Goal updated', data: { goals: profile.goals } });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete goal
// @route   DELETE /api/user/goals/:goalId
// @access  Private
const deleteGoal = async (req, res, next) => {
  try {
    const profile = await Profile.findOneAndUpdate(
      { user: req.user._id },
      { $pull: { goals: { _id: req.params.goalId } } },
      { new: true }
    );
    res.status(200).json({ success: true, message: 'Goal deleted', data: { goals: profile.goals } });
  } catch (error) {
    next(error);
  }
};

// @desc    Save career
// @route   POST /api/user/saved-careers
// @access  Private
const saveCareer = async (req, res, next) => {
  try {
    const { career } = req.body;
    if (!career) return next(createError(400, 'Career name is required'));

    const profile = await Profile.findOne({ user: req.user._id });
    if (profile.savedCareers.includes(career)) {
      // Remove if already saved (toggle)
      profile.savedCareers = profile.savedCareers.filter((c) => c !== career);
      await profile.save();
      return res.status(200).json({ success: true, message: 'Career removed from saved', data: { savedCareers: profile.savedCareers } });
    }

    profile.savedCareers.push(career);
    await profile.save();

    res.status(200).json({ success: true, message: 'Career saved', data: { savedCareers: profile.savedCareers } });
  } catch (error) {
    next(error);
  }
};

// @desc    Get activity log
// @route   GET /api/user/activity
// @access  Private
const getActivityLog = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      ActivityLog.find({ user: req.user._id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      ActivityLog.countDocuments({ user: req.user._id }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        logs,
        pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get dashboard stats
// @route   GET /api/user/dashboard-stats
// @access  Private
const getDashboardStats = async (req, res, next) => {
  try {
    const [profile, AssessmentResult, CareerReport, Roadmap] = await Promise.all([
      Profile.findOne({ user: req.user._id }),
      require('../models/AssessmentResult'),
      require('../models/CareerReport'),
      require('../models/Roadmap'),
    ]);

    const [assessmentCount, careerReportCount, roadmapCount, recentActivity] = await Promise.all([
      AssessmentResult.countDocuments({ user: req.user._id }),
      CareerReport.countDocuments({ user: req.user._id }),
      Roadmap.countDocuments({ user: req.user._id, isActive: true }),
      ActivityLog.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(5),
    ]);

    const latestCareerReport = await CareerReport.findOne({ user: req.user._id }).sort({ createdAt: -1 });
    const activeRoadmap = await Roadmap.findOne({ user: req.user._id, isActive: true }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: {
        profile,
        stats: {
          completedAssessments: assessmentCount,
          careerReports: careerReportCount,
          activeRoadmaps: roadmapCount,
          careerScore: profile?.careerScore || 0,
          profileCompleteness: profile?.profileCompleteness || 0,
          savedCareers: profile?.savedCareers?.length || 0,
          goals: profile?.goals?.length || 0,
          completedGoals: profile?.goals?.filter((g) => g.status === 'completed').length || 0,
        },
        latestCareerReport,
        activeRoadmap,
        recentActivity,
        savedCareers: profile?.savedCareers || [],
        upcomingGoals: profile?.goals?.filter((g) => g.status !== 'completed').slice(0, 3) || [],
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUserProfile,
  updateUser,
  updateProfile,
  uploadAvatar,
  addGoal,
  updateGoal,
  deleteGoal,
  saveCareer,
  getActivityLog,
  getDashboardStats,
};
