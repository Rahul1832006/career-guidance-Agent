const mongoose = require('mongoose');

const certificationSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    provider: {
      type: String,
      enum: ['Coursera', 'Udemy', 'Google', 'Microsoft', 'AWS', 'Oracle', 'Cisco', 'IBM', 'Meta', 'LinkedIn', 'edX', 'Other'],
      required: true,
    },
    providerLogo: { type: String, default: '' },
    url: { type: String, default: '' },
    description: { type: String, default: '' },
    duration: { type: String, default: '' },
    level: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced', 'expert'],
      default: 'beginner',
    },
    skills: [{ type: String }],
    careerGoals: [{ type: String }],
    price: { type: String, default: 'Free' },
    rating: { type: Number, default: 4.0 },
    enrollments: { type: Number, default: 0 },
    language: { type: String, default: 'English' },
    certificate: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true },
    tags: [{ type: String }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Certification', certificationSchema);
