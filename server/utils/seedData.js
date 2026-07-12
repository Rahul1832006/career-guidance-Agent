require('dotenv').config();
const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/career-guidance';
  await mongoose.connect(uri);
  console.log('MongoDB connected for seeding');
};

const seedAll = async () => {
  try {
    await connectDB();

    // Dynamic requires after connection
    const User = require('../models/User');
    const Profile = require('../models/Profile');
    const Assessment = require('../models/Assessment');
    const Job = require('../models/Job');
    const Company = require('../models/Company');
    const College = require('../models/College');
    const Certification = require('../models/Certification');

    // Clear collections
    await Promise.all([
      User.deleteMany({}),
      Profile.deleteMany({}),
      Assessment.deleteMany({}),
      Job.deleteMany({}),
      Company.deleteMany({}),
      College.deleteMany({}),
      Certification.deleteMany({}),
    ]);
    console.log('Collections cleared');

    // ─── Users ────────────────────────────────────────────────────────────
    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@careerguidance.com',
      password: 'Admin@123',
      role: 'admin',
      isEmailVerified: true,
    });
    await Profile.create({ user: adminUser._id });

    const student = await User.create({
      name: 'Rahul Sharma',
      email: 'student@careerguidance.com',
      password: 'Student@123',
      role: 'student',
      isEmailVerified: true,
    });
    await Profile.create({
      user: student._id,
      education: {
        degree: 'B.Tech',
        department: 'Computer Science',
        institution: 'IIT Delhi',
        currentYear: '3rd Year',
        cgpa: 8.5,
      },
      skills: {
        programmingLanguages: ['Python', 'JavaScript', 'Java'],
        softSkills: ['Communication', 'Teamwork'],
      },
      interests: ['Web Development', 'Machine Learning', 'Data Science'],
      dreamJob: 'Software Engineer at Google',
      preferredCountry: 'India',
      expectedSalary: '₹15-25 LPA',
      careerScore: 82,
    });
    console.log('Users seeded');

    // ─── Assessment ───────────────────────────────────────────────────────
    await Assessment.create({
      title: 'Full Stack Developer Aptitude Test',
      description: 'Assess your skills in programming, logic, and problem solving',
      category: 'general',
      duration: 30,
      totalMarks: 100,
      passingMarks: 50,
      questions: [
        {
          question: 'What is the time complexity of binary search?',
          options: ['O(n)', 'O(log n)', 'O(n²)', 'O(1)'],
          correctAnswer: 1,
          category: 'logical_reasoning',
          difficulty: 'easy',
          explanation: 'Binary search divides the array in half each step.',
        },
        {
          question: 'Which data structure uses LIFO principle?',
          options: ['Queue', 'Stack', 'Linked List', 'Tree'],
          correctAnswer: 1,
          category: 'programming',
          difficulty: 'easy',
          explanation: 'Stack uses Last In First Out.',
        },
        {
          question: 'What does CSS stand for?',
          options: ['Computer Style Sheets', 'Cascading Style Sheets', 'Creative Style Sheets', 'Colorful Style Sheets'],
          correctAnswer: 1,
          category: 'programming',
          difficulty: 'easy',
          explanation: 'CSS stands for Cascading Style Sheets.',
        },
        {
          question: 'Which of these is a NoSQL database?',
          options: ['MySQL', 'PostgreSQL', 'MongoDB', 'SQLite'],
          correctAnswer: 2,
          category: 'programming',
          difficulty: 'medium',
          explanation: 'MongoDB is a popular NoSQL document database.',
        },
        {
          question: 'What is the output of 2 + "2" in JavaScript?',
          options: ['4', '"22"', 'Error', '22'],
          correctAnswer: 1,
          category: 'programming',
          difficulty: 'medium',
          explanation: 'JavaScript concatenates string with number.',
        },
        {
          question: 'A team member disagrees with your approach. What do you do?',
          options: ['Ignore them', 'Listen and discuss pros and cons', 'Escalate immediately', 'Do it your way anyway'],
          correctAnswer: 1,
          category: 'teamwork',
          difficulty: 'easy',
          explanation: 'Open communication and collaboration are key.',
        },
        {
          question: 'You have 3 tasks and limited time. How do you prioritize?',
          options: ['Do the easiest first', 'Do them in any order', 'Prioritize by urgency and impact', 'Ask your manager'],
          correctAnswer: 2,
          category: 'time_management',
          difficulty: 'medium',
          explanation: 'Prioritizing by urgency and impact is most effective.',
        },
        {
          question: 'What is recursion?',
          options: ['A loop', 'A function calling itself', 'A data structure', 'An algorithm'],
          correctAnswer: 1,
          category: 'programming',
          difficulty: 'easy',
          explanation: 'Recursion is when a function calls itself.',
        },
        {
          question: 'Which HTTP method is used to update a resource?',
          options: ['GET', 'POST', 'PUT', 'DELETE'],
          correctAnswer: 2,
          category: 'programming',
          difficulty: 'medium',
          explanation: 'PUT is used to update an existing resource.',
        },
        {
          question: 'What is the best way to handle a difficult customer?',
          options: ['Argue with them', 'Ignore the complaint', 'Listen, empathize, and solve the problem', 'Transfer to someone else'],
          correctAnswer: 2,
          category: 'communication',
          difficulty: 'easy',
          explanation: 'Empathy and problem-solving are keys to handling difficult situations.',
        },
      ],
    });
    console.log('Assessments seeded');

    // ─── Jobs ─────────────────────────────────────────────────────────────
    await Job.insertMany([
      {
        title: 'Software Engineer – Frontend',
        company: 'Google',
        location: 'Bangalore, India',
        type: 'full-time',
        category: 'product',
        level: 'entry',
        description: 'Build scalable web applications using React.',
        skills: ['React', 'JavaScript', 'CSS', 'TypeScript'],
        salary: { min: 1200000, max: 2500000, currency: 'INR' },
        applyUrl: 'https://careers.google.com',
        education: 'B.Tech/BE in CS or related',
        experience: '0-2 years',
      },
      {
        title: 'Data Scientist',
        company: 'Microsoft',
        location: 'Hyderabad, India',
        type: 'full-time',
        category: 'product',
        level: 'mid',
        description: 'Apply ML to solve complex business problems.',
        skills: ['Python', 'Machine Learning', 'TensorFlow', 'SQL'],
        salary: { min: 1500000, max: 3000000, currency: 'INR' },
        applyUrl: 'https://careers.microsoft.com',
        education: 'B.Tech/M.Tech in CS',
        experience: '2-4 years',
      },
      {
        title: 'Backend Developer Intern',
        company: 'Flipkart',
        location: 'Bangalore, India',
        type: 'internship',
        category: 'product',
        level: 'intern',
        description: 'Work on microservices and APIs.',
        skills: ['Java', 'Spring Boot', 'MySQL', 'Docker'],
        salary: { min: 50000, max: 80000, currency: 'INR' },
        applyUrl: 'https://careers.flipkart.com',
        education: 'B.Tech pursuing',
        experience: '0',
      },
      {
        title: 'Full Stack Developer',
        company: 'Razorpay',
        location: 'Remote',
        type: 'remote',
        category: 'startup',
        level: 'entry',
        description: 'Develop fintech solutions end-to-end.',
        skills: ['React', 'Node.js', 'PostgreSQL', 'Redis'],
        salary: { min: 800000, max: 1600000, currency: 'INR' },
        applyUrl: 'https://razorpay.com/jobs',
        education: 'B.Tech or equivalent',
        experience: '0-3 years',
      },
      {
        title: 'DevOps Engineer',
        company: 'Amazon',
        location: 'Hyderabad, India',
        type: 'full-time',
        category: 'mnc',
        level: 'mid',
        description: 'Manage cloud infrastructure and CI/CD pipelines.',
        skills: ['AWS', 'Docker', 'Kubernetes', 'Terraform'],
        salary: { min: 1800000, max: 3500000, currency: 'INR' },
        applyUrl: 'https://amazon.jobs',
        education: 'B.Tech in CS/IT',
        experience: '2-5 years',
      },
    ]);
    console.log('Jobs seeded');

    // ─── Companies ────────────────────────────────────────────────────────
    await Company.insertMany([
      {
        name: 'Google',
        category: 'product',
        size: 'enterprise',
        headquarters: 'Mountain View, CA, USA',
        industry: 'Technology',
        techStack: ['Python', 'Go', 'C++', 'Java', 'JavaScript'],
        requiredSkills: ['DSA', 'System Design', 'Problem Solving'],
        avgSalary: { fresher: '₹20-40 LPA', experienced: '₹40-80 LPA' },
        glassdoorRating: 4.5,
        benefits: ['Health Insurance', 'Remote Work', 'Stock Options', 'Learning Budget'],
        workCulture: 'Innovative, collaborative, data-driven',
        hiringProcess: ['Online Test', 'Phone Screen', '4-5 Technical Rounds', 'HR Round'],
        interviewTips: ['Master DSA', 'Practice system design', "Study Google's engineering blog"],
        tags: ['FAANG', 'Top Tech', 'Dream Company'],
      },
      {
        name: 'Microsoft',
        category: 'product',
        size: 'enterprise',
        headquarters: 'Redmond, WA, USA',
        industry: 'Technology',
        techStack: ['C#', '.NET', 'Azure', 'TypeScript', 'Python'],
        requiredSkills: ['DSA', 'OOP', 'Cloud Computing'],
        avgSalary: { fresher: '₹18-35 LPA', experienced: '₹35-70 LPA' },
        glassdoorRating: 4.4,
        benefits: ['Health Insurance', 'Flexible Hours', 'Stock Options'],
        workCulture: 'Growth mindset, inclusive, collaborative',
        hiringProcess: ['Online Assessment', 'Technical Interviews', 'Design Interview', 'HR'],
        interviewTips: ['Focus on C# and .NET', 'Study Azure basics', 'Behavioral questions matter'],
        tags: ['FAANG', 'Top Tech'],
      },
      {
        name: 'Infosys',
        category: 'service',
        size: 'enterprise',
        headquarters: 'Bangalore, India',
        industry: 'IT Services',
        techStack: ['Java', 'Python', 'SAP', '.NET', 'Oracle'],
        requiredSkills: ['Core Java', 'SQL', 'Logical Reasoning'],
        avgSalary: { fresher: '₹3.6-5 LPA', experienced: '₹8-20 LPA' },
        glassdoorRating: 3.8,
        benefits: ['Medical Insurance', 'Learning Platform', 'Onsite Opportunities'],
        workCulture: 'Professional, structured, process-driven',
        hiringProcess: ['Online Test (InfyTQ)', 'Technical Interview', 'HR Interview'],
        interviewTips: ['Clear InfyTQ certification', 'Brush up core Java', 'Good communication required'],
        tags: ['MNC', 'Mass Recruiter'],
      },
      {
        name: 'Razorpay',
        category: 'startup',
        size: 'medium',
        headquarters: 'Bangalore, India',
        industry: 'Fintech',
        techStack: ['React', 'Node.js', 'Go', 'Redis', 'PostgreSQL'],
        requiredSkills: ['Full Stack', 'Scalability', 'Problem Solving'],
        avgSalary: { fresher: '₹12-20 LPA', experienced: '₹25-60 LPA' },
        glassdoorRating: 4.1,
        benefits: ['ESOPs', 'Fast Growth', 'Flexible Work'],
        workCulture: 'Fast-paced, ownership-driven, high impact',
        hiringProcess: ['Coding Round', 'System Design', 'Culture Fit'],
        interviewTips: ['Show ownership mindset', 'Discuss scalability', 'Be ready for fast pace'],
        tags: ['Startup', 'Unicorn', 'Fintech'],
      },
    ]);
    console.log('Companies seeded');

    // ─── Colleges ─────────────────────────────────────────────────────────
    await College.insertMany([
      {
        name: 'Indian Institute of Technology Bombay',
        location: { city: 'Mumbai', state: 'Maharashtra', country: 'India' },
        type: 'government',
        ranking: { nirf: 3, national: 3 },
        averageFees: 200000,
        placementStats: {
          averagePackage: 2500000,
          highestPackage: 30000000,
          placementPercentage: 95,
          topRecruiters: ['Google', 'Microsoft', 'Goldman Sachs', 'McKinsey'],
        },
        facilities: ['World-class labs', 'Sports complex', 'Innovation hub'],
        hasHostel: true,
        hasScholarship: true,
        entranceExams: ['JEE Advanced'],
        description: 'Premier engineering institute of India.',
        tags: ['IIT', 'Government', 'Top Ranked'],
      },
      {
        name: 'BITS Pilani',
        location: { city: 'Pilani', state: 'Rajasthan', country: 'India' },
        type: 'deemed',
        ranking: { nirf: 25, national: 10 },
        averageFees: 500000,
        placementStats: {
          averagePackage: 2000000,
          highestPackage: 25000000,
          placementPercentage: 90,
          topRecruiters: ['Amazon', 'Adobe', 'Samsung', 'Qualcomm'],
        },
        facilities: ['WILP program', 'Research centers', 'International collaborations'],
        hasHostel: true,
        hasScholarship: true,
        entranceExams: ['BITSAT'],
        description: 'Top deemed university with excellent placement record.',
        tags: ['BITS', 'Deemed', 'Top Placement'],
      },
      {
        name: 'VIT Vellore',
        location: { city: 'Vellore', state: 'Tamil Nadu', country: 'India' },
        type: 'deemed',
        ranking: { nirf: 11, national: 5 },
        averageFees: 300000,
        placementStats: {
          averagePackage: 800000,
          highestPackage: 10000000,
          placementPercentage: 85,
          topRecruiters: ['TCS', 'Wipro', 'CTS', 'Infosys'],
        },
        facilities: ['Tech Park', 'Innovation center', 'International exchange'],
        hasHostel: true,
        hasScholarship: true,
        entranceExams: ['VITEEE'],
        description: 'Industry-focused engineering university with strong placements.',
        tags: ['VIT', 'Private', 'Mass Placements'],
      },
    ]);
    console.log('Colleges seeded');

    // ─── Certifications ───────────────────────────────────────────────────
    await Certification.insertMany([
      {
        title: 'Google Data Analytics Certificate',
        provider: 'Google',
        url: 'https://coursera.org/professional-certificates/google-data-analytics',
        description: 'Prepare for a career in data analytics. No experience required.',
        duration: '6 months',
        level: 'beginner',
        skills: ['Data Analysis', 'SQL', 'Tableau', 'R'],
        careerGoals: ['Data Analyst', 'Business Analyst', 'Data Scientist'],
        price: 'Paid',
        rating: 4.8,
        enrollments: 1200000,
        certificate: true,
        tags: ['Data', 'Analytics', 'Google'],
      },
      {
        title: 'AWS Cloud Practitioner',
        provider: 'AWS',
        url: 'https://aws.amazon.com/certification/certified-cloud-practitioner',
        description: 'Foundational understanding of AWS Cloud concepts.',
        duration: '3 months',
        level: 'beginner',
        skills: ['AWS', 'Cloud Computing', 'S3', 'EC2'],
        careerGoals: ['Cloud Engineer', 'DevOps Engineer', 'Solutions Architect'],
        price: 'Paid',
        rating: 4.7,
        enrollments: 800000,
        certificate: true,
        tags: ['Cloud', 'AWS', 'DevOps'],
      },
      {
        title: 'Meta Front-End Developer Certificate',
        provider: 'Meta',
        url: 'https://coursera.org/professional-certificates/meta-front-end-developer',
        description: 'Launch a career in front-end development. Learn from Meta engineers.',
        duration: '7 months',
        level: 'beginner',
        skills: ['React', 'JavaScript', 'HTML', 'CSS', 'Git'],
        careerGoals: ['Frontend Developer', 'Full Stack Developer', 'Web Developer'],
        price: 'Paid',
        rating: 4.6,
        enrollments: 600000,
        certificate: true,
        tags: ['Frontend', 'React', 'Meta'],
      },
      {
        title: 'Microsoft Azure Fundamentals AZ-900',
        provider: 'Microsoft',
        url: 'https://learn.microsoft.com/certifications/azure-fundamentals',
        description: 'Demonstrate foundational knowledge of cloud concepts and Azure services.',
        duration: '2 months',
        level: 'beginner',
        skills: ['Azure', 'Cloud Services', 'Networking', 'Security'],
        careerGoals: ['Cloud Engineer', 'Azure Developer', 'DevOps'],
        price: 'Paid',
        rating: 4.5,
        certificate: true,
        tags: ['Azure', 'Microsoft', 'Cloud'],
      },
      {
        title: 'IBM Data Science Professional Certificate',
        provider: 'IBM',
        url: 'https://coursera.org/professional-certificates/ibm-data-science',
        description: 'Kickstart your career in data science with hands-on projects.',
        duration: '10 months',
        level: 'beginner',
        skills: ['Python', 'Machine Learning', 'Data Visualization', 'SQL', 'Jupyter'],
        careerGoals: ['Data Scientist', 'ML Engineer', 'Data Analyst'],
        price: 'Paid',
        rating: 4.7,
        enrollments: 750000,
        certificate: true,
        tags: ['Data Science', 'IBM', 'Python'],
      },
    ]);
    console.log('Certifications seeded');

    console.log('\n✅ All data seeded successfully!');
    console.log('─────────────────────────────────────');
    console.log('Admin:   admin@careerguidance.com   / Admin@123');
    console.log('Student: student@careerguidance.com / Student@123');
    console.log('─────────────────────────────────────');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seedAll();
