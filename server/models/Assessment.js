const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  options: [{ type: String }],
  correctAnswer: { type: Number }, // index of correct option
  category: {
    type: String,
    enum: [
      'logical_reasoning',
      'programming',
      'communication',
      'leadership',
      'problem_solving',
      'creativity',
      'analytical_thinking',
      'teamwork',
      'confidence',
      'time_management',
    ],
    required: true,
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium',
  },
  explanation: { type: String, default: '' },
});

const assessmentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: '' },
    questions: [questionSchema],
    duration: { type: Number, default: 30 }, // minutes
    totalMarks: { type: Number, default: 100 },
    passingMarks: { type: Number, default: 40 },
    isActive: { type: Boolean, default: true },
    category: { type: String, default: 'general' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Assessment', assessmentSchema);
