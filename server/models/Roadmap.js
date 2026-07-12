const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  type: { type: String, enum: ['daily', 'weekly', 'monthly'], default: 'daily' },
  resources: [{ type: String }],
  isCompleted: { type: Boolean, default: false },
  completedAt: Date,
  week: { type: Number },
  month: { type: Number },
  day: { type: Number },
});

const roadmapSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: { type: String, required: true },
    careerGoal: { type: String, default: '' },
    duration: {
      type: String,
      enum: ['30days', '60days', '90days', '180days', '1year'],
      required: true,
    },
    tasks: [taskSchema],
    progress: { type: Number, default: 0 }, // percentage
    isActive: { type: Boolean, default: true },
    aiGenerated: { type: Boolean, default: true },
    certifications: [{ type: String }],
    projects: [{ type: String }],
    practiceQuestions: [{ type: String }],
    resources: [
      {
        title: String,
        url: String,
        type: { type: String, enum: ['video', 'article', 'course', 'book', 'other'] },
      },
    ],
  },
  { timestamps: true }
);

// Update progress before saving
roadmapSchema.pre('save', function (next) {
  if (this.tasks.length > 0) {
    const completed = this.tasks.filter((t) => t.isCompleted).length;
    this.progress = Math.round((completed / this.tasks.length) * 100);
  }
  next();
});

module.exports = mongoose.model('Roadmap', roadmapSchema);
