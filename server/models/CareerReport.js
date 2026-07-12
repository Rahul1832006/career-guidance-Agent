const mongoose = require('mongoose');

const careerReportSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    inputData: {
      education: {
        degree: String,
        department: String,
        currentYear: String,
        cgpa: Number,
      },
      skills: {
        programmingLanguages: [String],
        softSkills: [String],
      },
      interests: [String],
      hobbies: [String],
      strengths: [String],
      weaknesses: [String],
      dreamJob: String,
      preferredCountry: String,
      expectedSalary: String,
      personalityType: String,
      languagesKnown: [String],
      preferredWorkStyle: String,
    },
    aiResponse: {
      careerRecommendation: { type: String, default: '' },
      careerMatchScore: { type: Number, default: 0 },
      bestCareerPath: { type: String, default: '' },
      reason: { type: String, default: '' },
      requiredSkills: [{ type: String }],
      missingSkills: [{ type: String }],
      learningRoadmap: { type: String, default: '' },
      futureScope: { type: String, default: '' },
      salaryRange: { type: String, default: '' },
      jobDemand: { type: String, default: '' },
      topCompanies: [{ type: String }],
      internshipSuggestions: [{ type: String }],
      certificationSuggestions: [{ type: String }],
      projectSuggestions: [{ type: String }],
      interviewPreparationTips: [{ type: String }],
      resumeImprovementTips: [{ type: String }],
      linkedinSuggestions: [{ type: String }],
      roadmap: { type: String, default: '' },
      motivation: { type: String, default: '' },
      actionPlan: [{ type: String }],
      alternativeCareers: [{ type: String }],
    },
    isSaved: { type: Boolean, default: true },
    version: { type: Number, default: 1 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('CareerReport', careerReportSchema);
