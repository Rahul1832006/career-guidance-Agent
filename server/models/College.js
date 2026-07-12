const mongoose = require('mongoose');

const collegeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    logo: { type: String, default: '' },
    website: { type: String, default: '' },
    location: {
      city: String,
      state: String,
      country: { type: String, default: 'India' },
    },
    type: {
      type: String,
      enum: ['government', 'private', 'deemed', 'autonomous'],
      default: 'private',
    },
    ranking: {
      nirf: { type: Number },
      qs: { type: Number },
      national: { type: Number },
    },
    courses: [
      {
        name: String,
        duration: String,
        fees: Number,
        eligibility: String,
        seats: Number,
      },
    ],
    averageFees: { type: Number, default: 0 },
    placementStats: {
      averagePackage: { type: Number, default: 0 },
      highestPackage: { type: Number, default: 0 },
      placementPercentage: { type: Number, default: 0 },
      topRecruiters: [String],
    },
    facilities: [{ type: String }],
    hasHostel: { type: Boolean, default: false },
    hasScholarship: { type: Boolean, default: false },
    scholarshipDetails: { type: String, default: '' },
    entranceExams: [{ type: String }],
    description: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
    tags: [{ type: String }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('College', collegeSchema);
