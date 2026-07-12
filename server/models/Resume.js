const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    // Resume Builder data
    personalInfo: {
      name: { type: String, default: '' },
      email: { type: String, default: '' },
      phone: { type: String, default: '' },
      location: { type: String, default: '' },
      linkedinUrl: { type: String, default: '' },
      githubUrl: { type: String, default: '' },
      portfolioUrl: { type: String, default: '' },
      summary: { type: String, default: '' },
    },
    education: [
      {
        institution: String,
        degree: String,
        field: String,
        startDate: String,
        endDate: String,
        gpa: String,
        achievements: [String],
      },
    ],
    experience: [
      {
        company: String,
        position: String,
        location: String,
        startDate: String,
        endDate: String,
        current: { type: Boolean, default: false },
        description: String,
        achievements: [String],
      },
    ],
    skills: {
      technical: [String],
      soft: [String],
      languages: [String],
      tools: [String],
    },
    projects: [
      {
        title: String,
        description: String,
        technologies: [String],
        url: String,
        githubUrl: String,
        startDate: String,
        endDate: String,
      },
    ],
    certifications: [
      {
        name: String,
        issuer: String,
        date: String,
        url: String,
        credentialId: String,
      },
    ],
    awards: [
      {
        title: String,
        issuer: String,
        date: String,
        description: String,
      },
    ],
    template: {
      type: String,
      enum: ['modern', 'classic', 'minimal', 'creative', 'professional'],
      default: 'modern',
    },
    // Resume Analyzer data
    uploadedFile: {
      filename: { type: String, default: '' },
      originalName: { type: String, default: '' },
      path: { type: String, default: '' },
      mimetype: { type: String, default: '' },
      size: { type: Number, default: 0 },
    },
    extractedText: { type: String, default: '' },
    analysisResult: {
      atsScore: { type: Number, default: 0 },
      resumeRating: { type: Number, default: 0 },
      skills: [{ type: String }],
      missingSkills: [{ type: String }],
      grammarScore: { type: Number, default: 0 },
      projects: [{ type: String }],
      achievements: [{ type: String }],
      weakPoints: [{ type: String }],
      strengths: [{ type: String }],
      suggestions: [{ type: String }],
      improvements: [{ type: String }],
      keywords: [{ type: String }],
      summary: { type: String, default: '' },
    },
    isBuilt: { type: Boolean, default: false }, // true = built by builder, false = uploaded
  },
  { timestamps: true }
);

module.exports = mongoose.model('Resume', resumeSchema);
