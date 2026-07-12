const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    company: { type: String, required: true },
    location: { type: String, default: '' },
    type: {
      type: String,
      enum: ['full-time', 'part-time', 'internship', 'remote', 'contract', 'freelance'],
      default: 'full-time',
    },
    category: {
      type: String,
      enum: ['product', 'service', 'startup', 'government', 'remote', 'mnc'],
      default: 'product',
    },
    level: {
      type: String,
      enum: ['entry', 'mid', 'senior', 'lead', 'intern'],
      default: 'entry',
    },
    description: { type: String, default: '' },
    requirements: [{ type: String }],
    skills: [{ type: String }],
    salary: {
      min: { type: Number, default: 0 },
      max: { type: Number, default: 0 },
      currency: { type: String, default: 'INR' },
    },
    applyUrl: { type: String, default: '' },
    companyLogo: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
    postedAt: { type: Date, default: Date.now },
    deadline: Date,
    benefits: [{ type: String }],
    education: { type: String, default: '' },
    experience: { type: String, default: '' },
    tags: [{ type: String }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Job', jobSchema);
