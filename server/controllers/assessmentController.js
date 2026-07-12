const Assessment = require('../models/Assessment');
const AssessmentResult = require('../models/AssessmentResult');
const ActivityLog = require('../models/ActivityLog');
const { createError, paginateResponse } = require('../utils/helpers');
const { sendNotification } = require('../services/notificationService');
const { generateAssessmentQuestions } = require('../services/aiService');

// @desc    Get all assessments
// @route   GET /api/assessment
// @access  Private
const getAssessments = async (req, res, next) => {
  try {
    const { category, page = 1, limit = 10 } = req.query;
    const query = { isActive: true };
    if (category) query.category = category;

    const skip = (page - 1) * limit;
    const [assessments, total] = await Promise.all([
      Assessment.find(query)
        .select('-questions.correctAnswer -questions.explanation')
        .skip(skip)
        .limit(parseInt(limit))
        .sort({ createdAt: -1 }),
      Assessment.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: paginateResponse(assessments, total, page, limit),
    });
  } catch (error) {
    console.error(error);
    next(error);
  }
};

// @desc    Get assessment by ID
// @route   GET /api/assessment/:id
// @access  Private
const getAssessment = async (req, res, next) => {
  try {
    const assessment = await Assessment.findById(req.params.id).select(
      '-questions.correctAnswer -questions.explanation'
    );
    if (!assessment) return next(createError(404, 'Assessment not found'));
    res.status(200).json({ success: true, data: { assessment } });
  } catch (error) {
    console.error(error);
    next(error);
  }
};

// @desc    Submit assessment
// @route   POST /api/assessment/:id/submit
// @access  Private
const submitAssessment = async (req, res, next) => {
  try {
    const { answers, timeTaken, startedAt } = req.body;
    const assessment = await Assessment.findById(req.params.id);

    if (!assessment) return next(createError(404, 'Assessment not found'));

    // Calculate scores
    let totalScore = 0;
    const categoryScores = {};
    const processedAnswers = [];

    assessment.questions.forEach((question, index) => {
      const userAnswer = answers[index];
      const isCorrect = userAnswer === question.correctAnswer;
      const points = isCorrect ? (assessment.totalMarks / assessment.questions.length) : 0;
      totalScore += points;

      if (!categoryScores[question.category]) {
        categoryScores[question.category] = { correct: 0, total: 0 };
      }
      categoryScores[question.category].total++;
      if (isCorrect) categoryScores[question.category].correct++;

      processedAnswers.push({
        questionId: question._id,
        selectedAnswer: userAnswer,
        isCorrect,
        timeTaken: 0,
      });
    });

    const percentage = Math.round((totalScore / assessment.totalMarks) * 100);
    const passed = totalScore >= assessment.passingMarks;

    const categoryScoreArray = Object.entries(categoryScores).map(([category, data]) => ({
      category,
      score: data.correct,
      maxScore: data.total,
      percentage: Math.round((data.correct / data.total) * 100),
    }));

    // Generate report
    const strengths = categoryScoreArray
      .filter((c) => c.percentage >= 70)
      .map((c) => c.category.replace('_', ' '));
    const weaknesses = categoryScoreArray
      .filter((c) => c.percentage < 50)
      .map((c) => c.category.replace('_', ' '));

    const result = await AssessmentResult.create({
      user: req.user._id,
      assessment: assessment._id,
      answers: processedAnswers,
      totalScore: Math.round(totalScore),
      maxScore: assessment.totalMarks,
      percentage,
      categoryScores: categoryScoreArray,
      timeTaken: timeTaken || 0,
      passed,
      report: {
        strengths,
        weaknesses,
        suggestions: weaknesses.map((w) => `Improve your ${w} skills through practice`),
        summary: `You scored ${percentage}% (${Math.round(totalScore)}/${assessment.totalMarks}). ${passed ? 'Congratulations, you passed!' : 'Keep practicing to improve your score.'}`,
      },
      startedAt: startedAt ? new Date(startedAt) : new Date(Date.now() - (timeTaken || 0) * 60000),
      completedAt: new Date(),
    });

    await ActivityLog.create({
      user: req.user._id,
      action: 'Assessment Completed',
      description: `Completed "${assessment.title}" with ${percentage}%`,
      type: 'assessment',
      metadata: { resultId: result._id, score: percentage },
    });

    // Send notification
    await sendNotification({
      userId: req.user._id,
      title: passed ? 'Assessment Passed! 🎉' : 'Assessment Completed',
      message: `You scored ${percentage}% in "${assessment.title}"`,
      type: 'assessment',
      link: `/assessment/result/${result._id}`,
    });

    res.status(200).json({
      success: true,
      message: 'Assessment submitted successfully',
      data: { result },
    });
  } catch (error) {
    console.error(error);
    next(error);
  }
};

// @desc    Get assessment results
// @route   GET /api/assessment/results
// @access  Private
const getResults = async (req, res, next) => {
  try {
    const results = await AssessmentResult.find({ user: req.user._id })
      .populate('assessment', 'title category')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: { results } });
  } catch (error) {
    console.error(error);
    next(error);
  }
};

// @desc    Get single result
// @route   GET /api/assessment/results/:id
// @access  Private
const getResult = async (req, res, next) => {
  try {
    const result = await AssessmentResult.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).populate('assessment');

    if (!result) return next(createError(404, 'Result not found'));
    res.status(200).json({ success: true, data: { result } });
  } catch (error) {
    console.error(error);
    next(error);
  }
};

// @desc    Create assessment (Admin)
// @route   POST /api/assessment
// @access  Private/Admin
const createAssessment = async (req, res, next) => {
  try {
    const assessment = await Assessment.create({
      ...req.body,
      createdBy: req.user._id,
    });
    res.status(201).json({ success: true, message: 'Assessment created', data: { assessment } });
  } catch (error) {
    console.error(error);
    next(error);
  }
};

// @desc    Update assessment (Admin)
// @route   PUT /api/assessment/:id
// @access  Private/Admin
const updateAssessment = async (req, res, next) => {
  try {
    const assessment = await Assessment.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!assessment) return next(createError(404, 'Assessment not found'));
    res.status(200).json({ success: true, message: 'Assessment updated', data: { assessment } });
  } catch (error) {
    console.error(error);
    next(error);
  }
};

// @desc    Delete assessment (Admin)
// @route   DELETE /api/assessment/:id
// @access  Private/Admin
const deleteAssessment = async (req, res, next) => {
  try {
    const assessment = await Assessment.findByIdAndDelete(req.params.id);
    if (!assessment) return next(createError(404, 'Assessment not found'));
    res.status(200).json({ success: true, message: 'Assessment deleted' });
  } catch (error) {
    console.error(error);
    next(error);
  }
};

// @desc    Generate AI-powered assessment and persist it
// @route   POST /api/assessment/generate
// @access  Private
const generateAIAssessment = async (req, res, next) => {
  try {
    const { category = 'general', count = 10 } = req.body;

    // Valid categories come from the Assessment model enum; 'general' maps to a
    // mixed set so we pick a representative category for the AI prompt.
    const promptCategory = category === 'general' ? 'career aptitude' : category.replace('_', ' ');

    const aiResult = await generateAssessmentQuestions(promptCategory, parseInt(count, 10));

    if (!aiResult || !Array.isArray(aiResult.questions) || aiResult.questions.length === 0) {
      return next(createError(500, 'AI failed to generate questions. Please try again.'));
    }

    // Map AI output to the Assessment schema shape
    const questions = aiResult.questions.map((q) => ({
      question:      q.question,
      options:       q.options,
      correctAnswer: q.correctAnswer,   // numeric index
      category:      category === 'general' ? 'problem_solving' : category,
      difficulty:    q.difficulty || 'medium',
      explanation:   q.explanation || '',
    }));

    const totalMarks   = questions.length * 10;
    const passingMarks = Math.round(totalMarks * 0.4);

    const assessment = await Assessment.create({
      title:        `Career Assessment – ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`,
      description:  `AI-generated career assessment covering ${promptCategory}. Answer all questions honestly to receive a personalised career recommendation.`,
      questions,
      duration:     questions.length * 2,   // ~2 min per question
      totalMarks,
      passingMarks,
      isActive:     true,
      category,
      createdBy:    req.user._id,
    });

    await ActivityLog.create({
      user:        req.user._id,
      action:      'Assessment Generated',
      description: `Generated AI career assessment with ${questions.length} questions`,
      type:        'assessment',
      metadata:    { assessmentId: assessment._id },
    });

    res.status(201).json({
      success: true,
      message: 'Assessment generated successfully',
      data:    { assessmentId: assessment._id, questionCount: questions.length },
    });
  } catch (error) {
    console.error(error);
    next(error);
  }
};

module.exports = {
  getAssessments,
  getAssessment,
  submitAssessment,
  getResults,
  getResult,
  createAssessment,
  updateAssessment,
  deleteAssessment,
  generateAIAssessment,
};
