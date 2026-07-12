const mongoose = require('mongoose');

const companySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    logo: { type: String, default: '' },
    website: { type: String, default: '' },
    description: { type: String, default: '' },
    category: {
      type: String,
      enum: ['product', 'service', 'startup', 'mnc', 'government', 'remote-first'],
      default: 'product',
    },
    size: {
      type: String,
      enum: ['startup', 'small', 'medium', 'large', 'enterprise'],
      default: 'medium',
    },
    headquarters: { type: String, default: '' },
    founded: { type: Number },
    industry: { type: String, default: '' },
    techStack: [{ type: String }],
    requiredSkills: [{ type: String }],
    avgSalary: {
      fresher: { type: String, default: '' },
      experienced: { type: String, default: '' },
    },
    glassdoorRating: { type: Number, default: 0 },
    benefits: [{ type: String }],
    workCulture: { type: String, default: '' },
    hiringProcess: [{ type: String }],
    interviewTips: [{ type: String }],
    socialLinks: {
      linkedin: String,
      twitter: String,
      glassdoor: String,
    },
    isActive: { type: Boolean, default: true },
    tags: [{ type: String }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Company', companySchema);
