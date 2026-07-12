const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema({
  questionId: { type: mongoose.Schema.Types.ObjectId },
  selectedAnswer: { type: Number }, // index
  isCorrect: { type: Boolean },
  timeTaken: { type: Number, default: 0 }, // seconds
});

const categoryScoreSchema = new mongoose.Schema({
  category: { type: String },
  score: { type: Number },
  maxScore: { type: Number },
  percentage: { type: Number },
});

const assessmentResultSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    assessment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Assessment',
      required: true,
    },
    answers: [answerSchema],
    totalScore: { type: Number, default: 0 },
    maxScore: { type: Number, default: 100 },
    percentage: { type: Number, default: 0 },
    categoryScores: [categoryScoreSchema],
    timeTaken: { type: Number, default: 0 }, // minutes
    passed: { type: Boolean, default: false },
    report: {
      strengths: [{ type: String }],
      weaknesses: [{ type: String }],
      suggestions: [{ type: String }],
      summary: { type: String, default: '' },
    },
    startedAt: { type: Date, default: Date.now },
    completedAt: Date,
  },
  { timestamps: true }
);

module.exports = mongoose.model('AssessmentResult', assessmentResultSchema);
