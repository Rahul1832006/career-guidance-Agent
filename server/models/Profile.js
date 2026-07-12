const mongoose = require('mongoose');

const profileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    // Education
    education: {
      degree: { type: String, default: '' },
      department: { type: String, default: '' },
      institution: { type: String, default: '' },
      currentYear: { type: String, default: '' },
      cgpa: { type: Number, default: 0 },
      graduationYear: { type: String, default: '' },
    },
    // Skills
    skills: {
      programmingLanguages: [{ type: String }],
      softSkills: [{ type: String }],
      technicalSkills: [{ type: String }],
      tools: [{ type: String }],
    },
    // Interests & Personality
    interests: [{ type: String }],
    hobbies: [{ type: String }],
    strengths: [{ type: String }],
    weaknesses: [{ type: String }],
    // Career Goals
    dreamJob: { type: String, default: '' },
    preferredCountry: { type: String, default: '' },
    expectedSalary: { type: String, default: '' },
    preferredWorkStyle: {
      type: String,
      enum: ['remote', 'onsite', 'hybrid', ''],
      default: '',
    },
    // Personal
    languagesKnown: [{ type: String }],
    personalityType: { type: String, default: '' },
    bio: { type: String, default: '' },
    phone: { type: String, default: '' },
    location: { type: String, default: '' },
    linkedinUrl: { type: String, default: '' },
    githubUrl: { type: String, default: '' },
    portfolioUrl: { type: String, default: '' },
    // Career metrics
    careerScore: { type: Number, default: 0 },
    profileCompleteness: { type: Number, default: 0 },
    // Saved items
    savedCareers: [{ type: String }],
    savedJobs: [
      {
        jobId: String,
        title: String,
        company: String,
        savedAt: { type: Date, default: Date.now },
      },
    ],
    savedColleges: [{ type: String }],
    savedCertifications: [{ type: String }],
    // Goals
    goals: [
      {
        title: { type: String, required: true },
        description: String,
        targetDate: Date,
        status: {
          type: String,
          enum: ['pending', 'in-progress', 'completed'],
          default: 'pending',
        },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

// Calculate profile completeness before save
profileSchema.pre('save', function (next) {
  const fields = [
    this.education.degree,
    this.education.department,
    this.education.institution,
    this.skills.programmingLanguages.length > 0,
    this.skills.softSkills.length > 0,
    this.interests.length > 0,
    this.dreamJob,
    this.preferredCountry,
    this.bio,
    this.phone,
  ];
  const filled = fields.filter(Boolean).length;
  this.profileCompleteness = Math.round((filled / fields.length) * 100);
  next();
});

module.exports = mongoose.model('Profile', profileSchema);
