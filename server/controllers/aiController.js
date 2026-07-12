const CareerReport = require('../models/CareerReport');
const Roadmap = require('../models/Roadmap');
const SkillGap = require('../models/SkillGap');
const Profile = require('../models/Profile');
const ActivityLog = require('../models/ActivityLog');
const { createError } = require('../utils/helpers');
const aiService = require('../services/aiService');
const { sendNotification } = require('../services/notificationService');

// @desc    Generate career recommendation
// @route   POST /api/ai/career-recommendation
// @access  Private
const generateCareerRecommendation = async (req, res, next) => {
  try {
    const profileData = req.body;

    const aiResponse = await aiService.generateCareerRecommendation(profileData);

    // Save report
    const report = await CareerReport.create({
      user: req.user._id,
      inputData: profileData,
      aiResponse,
    });

    // Update profile career score
    await Profile.findOneAndUpdate(
      { user: req.user._id },
      { careerScore: aiResponse.careerMatchScore || 75 }
    );

    // Log activity
    await ActivityLog.create({
      user: req.user._id,
      action: 'Career Analysis',
      description: `Generated career recommendation for ${aiResponse.bestCareerPath}`,
      type: 'career_report',
      metadata: { reportId: report._id },
    });

    // Send notification
    await sendNotification({
      userId: req.user._id,
      title: 'Career Analysis Complete! 🎯',
      message: `Your career analysis is ready. Best match: ${aiResponse.bestCareerPath}`,
      type: 'achievement',
      link: `/career-report/${report._id}`,
    });

    res.status(200).json({
      success: true,
      message: 'Career recommendation generated successfully',
      data: { report, aiResponse },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get career reports
// @route   GET /api/ai/career-reports
// @access  Private
const getCareerReports = async (req, res, next) => {
  try {
    const reports = await CareerReport.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(10);
    res.status(200).json({ success: true, data: { reports } });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single career report
// @route   GET /api/ai/career-reports/:id
// @access  Private
const getCareerReport = async (req, res, next) => {
  try {
    const report = await CareerReport.findOne({ _id: req.params.id, user: req.user._id });
    if (!report) return next(createError(404, 'Career report not found'));
    res.status(200).json({ success: true, data: { report } });
  } catch (error) {
    next(error);
  }
};

// @desc    Generate learning roadmap
// @route   POST /api/ai/roadmap
// @access  Private
const generateRoadmap = async (req, res, next) => {
  try {
    const { careerGoal, currentSkills = [], duration = '90days' } = req.body;

    if (!careerGoal) return next(createError(400, 'Career goal is required'));

    const roadmapData = await aiService.generateLearningRoadmap(careerGoal, currentSkills, duration);

    if (!roadmapData) {
      return next(createError(500, 'Failed to generate roadmap. Please try again.'));
    }

    const roadmap = await Roadmap.create({
      user: req.user._id,
      title: roadmapData.title || `${careerGoal} Roadmap`,
      careerGoal,
      duration,
      tasks: (roadmapData.tasks || []).map((t) => ({
        title: t.title,
        description: t.description || '',
        type: t.type || 'daily',
        resources: t.resources || [],
        week: t.week,
        day: t.day,
        month: t.month,
      })),
      certifications: roadmapData.certifications || [],
      projects: roadmapData.projects || [],
      practiceQuestions: roadmapData.practiceQuestions || [],
      resources: roadmapData.resources || [],
    });

    await ActivityLog.create({
      user: req.user._id,
      action: 'Roadmap Created',
      description: `Generated ${duration} roadmap for ${careerGoal}`,
      type: 'roadmap',
    });

    res.status(201).json({ success: true, message: 'Roadmap generated successfully', data: { roadmap } });
  } catch (error) {
    next(error);
  }
};

// @desc    Get roadmaps
// @route   GET /api/ai/roadmaps
// @access  Private
const getRoadmaps = async (req, res, next) => {
  try {
    const roadmaps = await Roadmap.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: { roadmaps } });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single roadmap
// @route   GET /api/ai/roadmaps/:id
// @access  Private
const getRoadmap = async (req, res, next) => {
  try {
    const roadmap = await Roadmap.findOne({ _id: req.params.id, user: req.user._id });
    if (!roadmap) return next(createError(404, 'Roadmap not found'));
    res.status(200).json({ success: true, data: { roadmap } });
  } catch (error) {
    next(error);
  }
};

// @desc    Update task completion
// @route   PUT /api/ai/roadmaps/:id/tasks/:taskId
// @access  Private
const updateTaskCompletion = async (req, res, next) => {
  try {
    const roadmap = await Roadmap.findOne({ _id: req.params.id, user: req.user._id });
    if (!roadmap) return next(createError(404, 'Roadmap not found'));

    const task = roadmap.tasks.id(req.params.taskId);
    if (!task) return next(createError(404, 'Task not found'));

    task.isCompleted = req.body.isCompleted;
    if (req.body.isCompleted) task.completedAt = new Date();

    await roadmap.save();
    res.status(200).json({ success: true, message: 'Task updated', data: { roadmap } });
  } catch (error) {
    next(error);
  }
};

// @desc    Generate skill gap analysis
// @route   POST /api/ai/skill-gap
// @access  Private
const analyzeSkillGap = async (req, res, next) => {
  try {
    const { targetRole, currentSkills = [] } = req.body;
    if (!targetRole) return next(createError(400, 'Target role is required'));

    const analysis = await aiService.generateSkillGapAnalysis(currentSkills, targetRole);

    if (!analysis) {
      return next(createError(500, 'Failed to generate skill gap analysis.'));
    }

    const skillGap = await SkillGap.create({
      user: req.user._id,
      targetRole,
      currentSkills,
      requiredSkills: analysis.requiredSkills || [],
      missingSkills: analysis.missingSkills || [],
      matchPercentage: analysis.matchPercentage || 0,
      learningPlan: analysis.learningPlan || [],
      practicePlan: analysis.practicePlan || [],
      projectSuggestions: analysis.projectSuggestions || [],
      estimatedCompletionTime: analysis.estimatedCompletionTime || '',
      aiSummary: analysis.aiSummary || '',
    });

    await ActivityLog.create({
      user: req.user._id,
      action: 'Skill Gap Analysis',
      description: `Analyzed skill gap for ${targetRole}`,
      type: 'career_report',
    });

    res.status(200).json({ success: true, message: 'Skill gap analysis complete', data: { skillGap } });
  } catch (error) {
    next(error);
  }
};

// @desc    Get skill gap analyses
// @route   GET /api/ai/skill-gaps
// @access  Private
const getSkillGaps = async (req, res, next) => {
  try {
    const skillGaps = await SkillGap.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: { skillGaps } });
  } catch (error) {
    next(error);
  }
};

// @desc    Generate interview content
// @route   POST /api/ai/interview
// @access  Private
const generateInterview = async (req, res, next) => {
  try {
    const { role, type = 'technical', level = 'entry' } = req.body;
    if (!role) return next(createError(400, 'Role is required'));

    const content = await aiService.generateInterviewContent(role, type, level);

    if (!content) {
      return next(createError(500, 'Failed to generate interview content.'));
    }

    res.status(200).json({ success: true, data: { content } });
  } catch (error) {
    next(error);
  }
};

// @desc    Get college recommendations
// @route   POST /api/ai/college-recommendations
// @access  Private
const getCollegeRecommendations = async (req, res, next) => {
  try {
    const criteria = req.body;
    const recommendations = await aiService.generateCollegeRecommendations(criteria);

    res.status(200).json({ success: true, data: { recommendations } });
  } catch (error) {
    next(error);
  }
};

// @desc    Get motivational content
// @route   GET /api/ai/motivation
// @access  Private
const getMotivation = async (req, res, next) => {
  try {
    const profile = await Profile.findOne({ user: req.user._id });
    const userProfile = {
      name: req.user.name,
      dreamJob: profile?.dreamJob,
      education: profile?.education,
    };

    const content = await aiService.generateMotivationalContent(userProfile);
    res.status(200).json({ success: true, data: { content } });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  generateCareerRecommendation,
  getCareerReports,
  getCareerReport,
  generateRoadmap,
  getRoadmaps,
  getRoadmap,
  updateTaskCompletion,
  analyzeSkillGap,
  getSkillGaps,
  generateInterview,
  getCollegeRecommendations,
  getMotivation,
};
