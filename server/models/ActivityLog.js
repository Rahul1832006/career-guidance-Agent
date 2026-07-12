const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    action: { type: String, required: true },
    description: { type: String, default: '' },
    type: {
      type: String,
      enum: [
        'assessment',
        'career_report',
        'resume',
        'roadmap',
        'chat',
        'profile',
        'login',
        'logout',
        'goal',
        'job_saved',
        'certification',
        'learning',
      ],
      default: 'profile',
    },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
    ipAddress: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ActivityLog', activityLogSchema);
