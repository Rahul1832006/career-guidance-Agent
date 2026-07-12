const mongoose = require('mongoose');

const skillGapSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    targetRole: { type: String, required: true },
    currentSkills: [{ type: String }],
    requiredSkills: [{ type: String }],
    missingSkills: [{ type: String }],
    matchPercentage: { type: Number, default: 0 },
    learningPlan: [
      {
        skill: String,
        resources: [String],
        estimatedTime: String,
        priority: { type: String, enum: ['high', 'medium', 'low'], default: 'medium' },
        isCompleted: { type: Boolean, default: false },
      },
    ],
    practicePlan: [{ type: String }],
    projectSuggestions: [{ type: String }],
    estimatedCompletionTime: { type: String, default: '' },
    aiSummary: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SkillGap', skillGapSchema);
