const Resume = require('../models/Resume');
const ActivityLog = require('../models/ActivityLog');
const { createError } = require('../utils/helpers');
const { parseResume, cleanResumeText } = require('../services/resumeParser');
const { analyzeResumeWithAI } = require('../services/aiService');

// @desc    Upload and analyze resume
// @route   POST /api/resume/analyze
// @access  Private
const analyzeResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return next(createError(400, 'Please upload a resume file (PDF or DOCX).'));
    }

    // Parse resume text
    const extractedText = await parseResume(req.file.path, req.file.mimetype);
    const cleanedText = cleanResumeText(extractedText);

    if (!cleanedText || cleanedText.length < 50) {
      return next(createError(400, 'Could not extract text from resume. Please ensure it is not scanned/image-only.'));
    }

    // AI analysis
    const analysisResult = await analyzeResumeWithAI(cleanedText, req.body.jobRole || '');

    // Save resume record
    const resume = await Resume.findOneAndUpdate(
      { user: req.user._id, isBuilt: false },
      {
        user: req.user._id,
        uploadedFile: {
          filename: req.file.filename,
          originalName: req.file.originalname,
          path: req.file.path,
          mimetype: req.file.mimetype,
          size: req.file.size,
        },
        extractedText: cleanedText,
        analysisResult: analysisResult || {
          atsScore: 0,
          resumeRating: 0,
          skills: [],
          missingSkills: [],
          suggestions: ['Unable to analyze resume at this time. Please try again.'],
          improvements: [],
          summary: 'Analysis unavailable',
        },
        isBuilt: false,
      },
      { new: true, upsert: true }
    );

    await ActivityLog.create({
      user: req.user._id,
      action: 'Resume Analyzed',
      description: `Resume analyzed. ATS Score: ${analysisResult?.atsScore || 0}%`,
      type: 'resume',
    });

    res.status(200).json({
      success: true,
      message: 'Resume analyzed successfully',
      data: { resume, analysisResult },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get resume analysis
// @route   GET /api/resume/analysis
// @access  Private
const getResumeAnalysis = async (req, res, next) => {
  try {
    const resume = await Resume.findOne({ user: req.user._id, isBuilt: false }).sort({ createdAt: -1 });
    if (!resume) return next(createError(404, 'No analyzed resume found. Please upload a resume first.'));
    res.status(200).json({ success: true, data: { resume } });
  } catch (error) {
    next(error);
  }
};

// @desc    Save/update resume builder data
// @route   POST /api/resume/builder
// @access  Private
const saveBuiltResume = async (req, res, next) => {
  try {
    const resumeData = { ...req.body, user: req.user._id, isBuilt: true };

    const resume = await Resume.findOneAndUpdate(
      { user: req.user._id, isBuilt: true },
      resumeData,
      { new: true, upsert: true, runValidators: true }
    );

    await ActivityLog.create({
      user: req.user._id,
      action: 'Resume Saved',
      description: 'Resume builder data saved',
      type: 'resume',
    });

    res.status(200).json({ success: true, message: 'Resume saved', data: { resume } });
  } catch (error) {
    next(error);
  }
};

// @desc    Get built resume
// @route   GET /api/resume/builder
// @access  Private
const getBuiltResume = async (req, res, next) => {
  try {
    const resume = await Resume.findOne({ user: req.user._id, isBuilt: true });
    if (!resume) {
      return res.status(200).json({ success: true, data: { resume: null } });
    }
    res.status(200).json({ success: true, data: { resume } });
  } catch (error) {
    next(error);
  }
};

// @desc    Update resume template
// @route   PUT /api/resume/template
// @access  Private
const updateTemplate = async (req, res, next) => {
  try {
    const { template } = req.body;
    if (!template) return next(createError(400, 'Template is required'));

    const resume = await Resume.findOneAndUpdate(
      { user: req.user._id, isBuilt: true },
      { template },
      { new: true }
    );

    res.status(200).json({ success: true, message: 'Template updated', data: { resume } });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all user resumes
// @route   GET /api/resume
// @access  Private
const getUserResumes = async (req, res, next) => {
  try {
    const resumes = await Resume.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: { resumes } });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  analyzeResume,
  getResumeAnalysis,
  saveBuiltResume,
  getBuiltResume,
  updateTemplate,
  getUserResumes,
};
