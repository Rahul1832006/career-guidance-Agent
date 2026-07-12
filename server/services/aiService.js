const { generateContent, generateContentWithHistory } = require('../config/gemini');
const { extractJSON } = require('../utils/helpers');

// Generate career recommendations from student profile
const generateCareerRecommendation = async (profileData) => {
  const prompt = `
You are an expert AI Career Counselor. Analyze the following student profile and provide comprehensive career guidance.

Student Profile:
- Education: ${profileData.education?.degree || 'N/A'} in ${profileData.education?.department || 'N/A'}
- Current Year: ${profileData.education?.currentYear || 'N/A'}
- CGPA: ${profileData.education?.cgpa || 'N/A'}
- Programming Languages: ${(profileData.skills?.programmingLanguages || []).join(', ') || 'None'}
- Soft Skills: ${(profileData.skills?.softSkills || []).join(', ') || 'None'}
- Interests: ${(profileData.interests || []).join(', ') || 'None'}
- Hobbies: ${(profileData.hobbies || []).join(', ') || 'None'}
- Strengths: ${(profileData.strengths || []).join(', ') || 'None'}
- Weaknesses: ${(profileData.weaknesses || []).join(', ') || 'None'}
- Dream Job: ${profileData.dreamJob || 'Not specified'}
- Preferred Country: ${profileData.preferredCountry || 'Not specified'}
- Expected Salary: ${profileData.expectedSalary || 'Not specified'}
- Personality Type: ${profileData.personalityType || 'Not specified'}
- Languages Known: ${(profileData.languagesKnown || []).join(', ') || 'None'}
- Preferred Work Style: ${profileData.preferredWorkStyle || 'Not specified'}

Provide a comprehensive career guidance response in the following JSON format:
{
  "careerRecommendation": "Main career recommendation paragraph",
  "careerMatchScore": 85,
  "bestCareerPath": "Software Engineer / Full Stack Developer",
  "reason": "Detailed reason for this recommendation",
  "requiredSkills": ["skill1", "skill2", "skill3"],
  "missingSkills": ["skill1", "skill2"],
  "learningRoadmap": "Detailed learning roadmap description",
  "futureScope": "Future scope and opportunities",
  "salaryRange": "₹6-15 LPA (fresher), ₹15-40 LPA (3-5 years experience)",
  "jobDemand": "High demand - 100,000+ jobs available",
  "topCompanies": ["Google", "Microsoft", "Amazon", "Infosys", "TCS"],
  "internshipSuggestions": ["suggestion1", "suggestion2", "suggestion3"],
  "certificationSuggestions": ["cert1", "cert2", "cert3"],
  "projectSuggestions": ["project1", "project2", "project3"],
  "interviewPreparationTips": ["tip1", "tip2", "tip3", "tip4", "tip5"],
  "resumeImprovementTips": ["tip1", "tip2", "tip3"],
  "linkedinSuggestions": ["suggestion1", "suggestion2", "suggestion3"],
  "roadmap": "Step-by-step action roadmap",
  "motivation": "Motivational message for the student",
  "actionPlan": ["action1", "action2", "action3", "action4", "action5"],
  "alternativeCareers": ["career1", "career2", "career3"]
}

Return ONLY the JSON object, no markdown or extra text.
`;

  const response = await generateContent(prompt);
  const parsed = extractJSON(response);

  if (!parsed) {
    // Return structured fallback if JSON parsing fails
    return {
      careerRecommendation: response.substring(0, 500),
      careerMatchScore: 75,
      bestCareerPath: profileData.dreamJob || 'Software Engineer',
      reason: 'Based on your profile analysis',
      requiredSkills: profileData.skills?.programmingLanguages || [],
      missingSkills: [],
      learningRoadmap: 'Focus on building core skills and projects',
      futureScope: 'Excellent growth opportunities in the tech industry',
      salaryRange: '₹4-12 LPA',
      jobDemand: 'High',
      topCompanies: ['Google', 'Microsoft', 'Amazon', 'Infosys', 'TCS'],
      internshipSuggestions: ['Apply on LinkedIn', 'Check company websites', 'Use internshala.com'],
      certificationSuggestions: ['AWS Cloud Practitioner', 'Google Professional Certificate'],
      projectSuggestions: ['Build a portfolio project', 'Contribute to open source'],
      interviewPreparationTips: ['Practice DSA', 'Study system design', 'Mock interviews'],
      resumeImprovementTips: ['Add quantified achievements', 'Use action verbs'],
      linkedinSuggestions: ['Complete your profile', 'Connect with professionals'],
      roadmap: 'Month 1: Core Skills → Month 2: Projects → Month 3: Applications',
      motivation: 'You have great potential! Stay consistent and keep learning.',
      actionPlan: ['Complete profile', 'Learn required skills', 'Build projects', 'Apply for internships'],
      alternativeCareers: ['Data Scientist', 'Product Manager', 'DevOps Engineer'],
    };
  }

  return parsed;
};

// Generate learning roadmap
const generateLearningRoadmap = async (careerGoal, currentSkills, duration) => {
  const durationMap = {
    '30days': '30 days',
    '60days': '60 days',
    '90days': '90 days',
    '180days': '6 months',
    '1year': '1 year',
  };

  const prompt = `
You are an expert career coach. Create a detailed, actionable learning roadmap.

Career Goal: ${careerGoal}
Current Skills: ${currentSkills.join(', ') || 'Beginner level'}
Duration: ${durationMap[duration] || '90 days'}

Generate a structured roadmap in JSON format:
{
  "title": "Roadmap title",
  "overview": "Brief overview",
  "tasks": [
    {
      "title": "Task title",
      "description": "What to do",
      "type": "daily",
      "week": 1,
      "day": 1,
      "resources": ["Resource 1", "Resource 2"]
    }
  ],
  "certifications": ["cert1", "cert2"],
  "projects": ["project1", "project2"],
  "practiceQuestions": ["q1", "q2", "q3"],
  "resources": [
    { "title": "Resource Name", "url": "https://example.com", "type": "course" }
  ],
  "milestones": ["Week 1: Foundation", "Week 2: Core concepts"]
}

Generate at least 20 tasks spread across the duration. Return ONLY the JSON object.
`;

  const response = await generateContent(prompt);
  return extractJSON(response);
};

// Analyze resume with AI
const analyzeResumeWithAI = async (resumeText, jobRole = '') => {
  const prompt = `
You are an expert ATS (Applicant Tracking System) and resume reviewer.

Analyze this resume text and provide a detailed analysis:

Resume Text:
${resumeText}

${jobRole ? `Target Job Role: ${jobRole}` : ''}

Provide analysis in JSON format:
{
  "atsScore": 78,
  "resumeRating": 7.5,
  "skills": ["skill1", "skill2"],
  "missingSkills": ["skill1", "skill2"],
  "grammarScore": 85,
  "projects": ["project1", "project2"],
  "achievements": ["achievement1", "achievement2"],
  "weakPoints": ["weak point 1", "weak point 2"],
  "strengths": ["strength1", "strength2"],
  "suggestions": ["suggestion1", "suggestion2", "suggestion3"],
  "improvements": ["improvement1", "improvement2"],
  "keywords": ["keyword1", "keyword2"],
  "summary": "Overall assessment summary"
}

Return ONLY the JSON object, no extra text.
`;

  const response = await generateContent(prompt);
  return extractJSON(response);
};

// Generate skill gap analysis
const generateSkillGapAnalysis = async (currentSkills, targetRole) => {
  const prompt = `
You are a career skills expert. Analyze the skill gap for this student.

Current Skills: ${currentSkills.join(', ') || 'None listed'}
Target Role: ${targetRole}

Provide skill gap analysis in JSON format:
{
  "matchPercentage": 65,
  "requiredSkills": ["skill1", "skill2", "skill3"],
  "missingSkills": ["skill1", "skill2"],
  "learningPlan": [
    {
      "skill": "Skill Name",
      "resources": ["Resource 1", "Resource 2"],
      "estimatedTime": "2 weeks",
      "priority": "high"
    }
  ],
  "practicePlan": ["practice 1", "practice 2"],
  "projectSuggestions": ["project 1", "project 2"],
  "estimatedCompletionTime": "3 months",
  "aiSummary": "Summary of the gap analysis"
}

Return ONLY the JSON object.
`;

  const response = await generateContent(prompt);
  return extractJSON(response);
};

// Generate interview questions and feedback
const generateInterviewContent = async (role, type, level = 'entry') => {
  const prompt = `
You are an expert technical interviewer. Generate ${type} interview questions for:
Role: ${role}
Level: ${level}
Type: ${type}

Provide 10 questions with answers in JSON format:
{
  "questions": [
    {
      "question": "Question text",
      "category": "${type}",
      "difficulty": "medium",
      "expectedAnswer": "Model answer",
      "tips": "Tips for answering this question",
      "followUp": "Follow-up question"
    }
  ],
  "preparationTips": ["tip1", "tip2", "tip3"],
  "commonMistakes": ["mistake1", "mistake2"]
}

Return ONLY the JSON object.
`;

  const response = await generateContent(prompt);
  return extractJSON(response);
};

// AI chatbot response
const getChatbotResponse = async (messages, userContext = {}) => {
  const systemContext = `You are an expert AI Career Counselor for students. You help with:
- Career guidance and recommendations
- College selection and admissions
- Placement preparation
- Skill development advice
- Resume tips
- Interview preparation
- Learning roadmaps
- Industry insights

Student Context:
- Name: ${userContext.name || 'Student'}
- Education: ${userContext.education || 'Not specified'}
- Skills: ${userContext.skills || 'Not specified'}
- Dream Job: ${userContext.dreamJob || 'Not specified'}

Be helpful, encouraging, specific, and actionable. Keep responses concise but complete.`;

  const fullMessages = [
    { role: 'user', content: systemContext },
    { role: 'assistant', content: 'Understood! I am your AI Career Counselor. How can I help you today?' },
    ...messages,
  ];

  return await generateContentWithHistory(fullMessages);
};

// Generate assessment questions
const generateAssessmentQuestions = async (category, count = 10) => {
  const prompt = `
Generate ${count} multiple choice questions for a career assessment in the category: ${category}

Return JSON format:
{
  "questions": [
    {
      "question": "Question text",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 0,
      "category": "${category}",
      "difficulty": "medium",
      "explanation": "Why this is the correct answer"
    }
  ]
}

Make questions relevant to workplace scenarios and career aptitude. Return ONLY the JSON object.
`;

  const response = await generateContent(prompt);
  return extractJSON(response);
};

// Generate college recommendations
const generateCollegeRecommendations = async (criteria) => {
  const prompt = `
Recommend colleges based on these criteria:
- Marks/Score: ${criteria.marks || 'Not specified'}
- Budget: ${criteria.budget || 'Not specified'}
- Location: ${criteria.location || 'Any'}
- Course: ${criteria.course || 'Engineering/Technology'}
- Preference: ${criteria.preference || 'Good placement'}

Provide 5 college recommendations in JSON:
{
  "recommendations": [
    {
      "name": "College Name",
      "location": "City, State",
      "type": "Government/Private",
      "ranking": "NIRF Rank",
      "averageFees": "₹X Lakhs per year",
      "placementStats": "Average: ₹X LPA, Highest: ₹X LPA",
      "topRecruiters": ["Company1", "Company2"],
      "eligibility": "Eligibility criteria",
      "entranceExam": "JEE/State exam",
      "strengths": ["strength1", "strength2"],
      "website": "https://college.edu"
    }
  ]
}

Return ONLY the JSON object.
`;

  const response = await generateContent(prompt);
  return extractJSON(response);
};

// Generate motivation and action plan
const generateMotivationalContent = async (userProfile) => {
  const prompt = `
Generate a personalized motivational message and action plan for this student:
Name: ${userProfile.name}
Goal: ${userProfile.dreamJob || 'Career success'}
Current Status: ${userProfile.education?.degree} student

Return JSON:
{
  "motivationalMessage": "Personalized motivation paragraph",
  "quote": "Inspirational quote",
  "dailyHabits": ["habit1", "habit2", "habit3"],
  "weeklyGoals": ["goal1", "goal2", "goal3"],
  "monthlyMilestones": ["milestone1", "milestone2"],
  "successStories": "Brief mention of similar success stories"
}

Return ONLY the JSON object.
`;

  const response = await generateContent(prompt);
  return extractJSON(response);
};

module.exports = {
  generateCareerRecommendation,
  generateLearningRoadmap,
  analyzeResumeWithAI,
  generateSkillGapAnalysis,
  generateInterviewContent,
  getChatbotResponse,
  generateAssessmentQuestions,
  generateCollegeRecommendations,
  generateMotivationalContent,
};
