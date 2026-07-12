const Job = require('../models/Job');
const Company = require('../models/Company');
const Certification = require('../models/Certification');
const College = require('../models/College');
const Profile = require('../models/Profile');
const { createError, paginateResponse } = require('../utils/helpers');

// @desc    Get jobs with filters
// @route   GET /api/jobs
// @access  Private
const getJobs = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, type, category, level, location, search, skills } = req.query;
    const query = { isActive: true };

    if (type) query.type = type;
    if (category) query.category = category;
    if (level) query.level = level;
    if (location) query.location = new RegExp(location, 'i');
    if (search) query.$or = [
      { title: new RegExp(search, 'i') },
      { company: new RegExp(search, 'i') },
      { description: new RegExp(search, 'i') },
    ];
    if (skills) {
      const skillArray = skills.split(',').map((s) => s.trim());
      query.skills = { $in: skillArray.map((s) => new RegExp(s, 'i')) };
    }

    const skip = (page - 1) * limit;
    const [jobs, total] = await Promise.all([
      Job.find(query).sort({ postedAt: -1 }).skip(skip).limit(parseInt(limit)),
      Job.countDocuments(query),
    ]);

    res.status(200).json({ success: true, data: paginateResponse(jobs, total, page, limit) });
  } catch (error) {
    next(error);
  }
};

// @desc    Get personalized job recommendations
// @route   GET /api/jobs/recommendations
// @access  Private
const getJobRecommendations = async (req, res, next) => {
  try {
    const profile = await Profile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(200).json({ success: true, data: { jobs: [] } });
    }

    const skills = [
      ...(profile.skills?.programmingLanguages || []),
      ...(profile.skills?.technicalSkills || []),
    ];

    const query = { isActive: true };
    if (skills.length > 0) {
      query.skills = { $in: skills.map((s) => new RegExp(s, 'i')) };
    }

    const jobs = await Job.find(query).sort({ postedAt: -1 }).limit(20);
    res.status(200).json({ success: true, data: { jobs } });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single job
// @route   GET /api/jobs/:id
// @access  Private
const getJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return next(createError(404, 'Job not found'));
    res.status(200).json({ success: true, data: { job } });
  } catch (error) {
    next(error);
  }
};

// @desc    Get companies
// @route   GET /api/companies
// @access  Private
const getCompanies = async (req, res, next) => {
  try {
    const { page = 1, limit = 12, category, size, search } = req.query;
    const query = { isActive: true };

    if (category) query.category = category;
    if (size) query.size = size;
    if (search) query.$or = [
      { name: new RegExp(search, 'i') },
      { industry: new RegExp(search, 'i') },
      { tags: new RegExp(search, 'i') },
    ];

    const skip = (page - 1) * limit;
    const [companies, total] = await Promise.all([
      Company.find(query).sort({ name: 1 }).skip(skip).limit(parseInt(limit)),
      Company.countDocuments(query),
    ]);

    res.status(200).json({ success: true, data: paginateResponse(companies, total, page, limit) });
  } catch (error) {
    next(error);
  }
};

// @desc    Get company recommendations for user
// @route   GET /api/companies/recommendations
// @access  Private
const getCompanyRecommendations = async (req, res, next) => {
  try {
    const profile = await Profile.findOne({ user: req.user._id });
    const skills = [
      ...(profile?.skills?.programmingLanguages || []),
      ...(profile?.skills?.technicalSkills || []),
    ];

    const query = { isActive: true };
    if (skills.length > 0) {
      query.requiredSkills = { $in: skills.map((s) => new RegExp(s, 'i')) };
    }

    const companies = await Company.find(query).limit(10);
    res.status(200).json({ success: true, data: { companies } });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single company
// @route   GET /api/companies/:id
// @access  Private
const getCompany = async (req, res, next) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) return next(createError(404, 'Company not found'));
    res.status(200).json({ success: true, data: { company } });
  } catch (error) {
    next(error);
  }
};

// @desc    Get certifications
// @route   GET /api/certifications
// @access  Private
const getCertifications = async (req, res, next) => {
  try {
    const { page = 1, limit = 12, provider, level, search, careerGoal } = req.query;
    const query = { isActive: true };

    if (provider) query.provider = provider;
    if (level) query.level = level;
    if (careerGoal) query.careerGoals = new RegExp(careerGoal, 'i');
    if (search) query.$or = [
      { title: new RegExp(search, 'i') },
      { description: new RegExp(search, 'i') },
      { skills: new RegExp(search, 'i') },
    ];

    const skip = (page - 1) * limit;
    const [certifications, total] = await Promise.all([
      Certification.find(query).sort({ rating: -1 }).skip(skip).limit(parseInt(limit)),
      Certification.countDocuments(query),
    ]);

    res.status(200).json({ success: true, data: paginateResponse(certifications, total, page, limit) });
  } catch (error) {
    next(error);
  }
};

// @desc    Get certification recommendations
// @route   GET /api/certifications/recommendations
// @access  Private
const getCertificationRecommendations = async (req, res, next) => {
  try {
    const profile = await Profile.findOne({ user: req.user._id });
    const dreamJob = profile?.dreamJob || '';
    const interests = profile?.interests || [];

    const query = { isActive: true };
    if (dreamJob || interests.length > 0) {
      query.$or = [
        { careerGoals: new RegExp(dreamJob, 'i') },
        ...interests.map((i) => ({ skills: new RegExp(i, 'i') })),
      ].filter((q) => Object.keys(q).length > 0);
    }

    const certifications = await Certification.find(query).sort({ rating: -1 }).limit(10);
    res.status(200).json({ success: true, data: { certifications } });
  } catch (error) {
    next(error);
  }
};

// @desc    Get colleges
// @route   GET /api/colleges
// @access  Private
const getColleges = async (req, res, next) => {
  try {
    const { page = 1, limit = 12, type, search, location, hasHostel, hasScholarship } = req.query;
    const query = { isActive: true };

    if (type) query.type = type;
    if (hasHostel === 'true') query.hasHostel = true;
    if (hasScholarship === 'true') query.hasScholarship = true;
    if (location) query['location.state'] = new RegExp(location, 'i');
    if (search) query.$or = [
      { name: new RegExp(search, 'i') },
      { description: new RegExp(search, 'i') },
    ];

    const skip = (page - 1) * limit;
    const [colleges, total] = await Promise.all([
      College.find(query).sort({ 'ranking.nirf': 1 }).skip(skip).limit(parseInt(limit)),
      College.countDocuments(query),
    ]);

    res.status(200).json({ success: true, data: paginateResponse(colleges, total, page, limit) });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single college
// @route   GET /api/colleges/:id
// @access  Private
const getCollege = async (req, res, next) => {
  try {
    const college = await College.findById(req.params.id);
    if (!college) return next(createError(404, 'College not found'));
    res.status(200).json({ success: true, data: { college } });
  } catch (error) {
    next(error);
  }
};

// CRUD for Admin
const createJob = async (req, res, next) => {
  try {
    const job = await Job.create(req.body);
    res.status(201).json({ success: true, data: { job } });
  } catch (error) { next(error); }
};

const updateJob = async (req, res, next) => {
  try {
    const job = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!job) return next(createError(404, 'Job not found'));
    res.status(200).json({ success: true, data: { job } });
  } catch (error) { next(error); }
};

const deleteJob = async (req, res, next) => {
  try {
    await Job.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Job deleted' });
  } catch (error) { next(error); }
};

const createCompany = async (req, res, next) => {
  try {
    const company = await Company.create(req.body);
    res.status(201).json({ success: true, data: { company } });
  } catch (error) { next(error); }
};

const updateCompany = async (req, res, next) => {
  try {
    const company = await Company.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!company) return next(createError(404, 'Company not found'));
    res.status(200).json({ success: true, data: { company } });
  } catch (error) { next(error); }
};

const deleteCompany = async (req, res, next) => {
  try {
    await Company.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Company deleted' });
  } catch (error) { next(error); }
};

const createCertification = async (req, res, next) => {
  try {
    const cert = await Certification.create(req.body);
    res.status(201).json({ success: true, data: { certification: cert } });
  } catch (error) { next(error); }
};

const updateCertification = async (req, res, next) => {
  try {
    const cert = await Certification.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!cert) return next(createError(404, 'Certification not found'));
    res.status(200).json({ success: true, data: { certification: cert } });
  } catch (error) { next(error); }
};

const deleteCertification = async (req, res, next) => {
  try {
    await Certification.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Certification deleted' });
  } catch (error) { next(error); }
};

const createCollege = async (req, res, next) => {
  try {
    const college = await College.create(req.body);
    res.status(201).json({ success: true, data: { college } });
  } catch (error) { next(error); }
};

const updateCollege = async (req, res, next) => {
  try {
    const college = await College.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!college) return next(createError(404, 'College not found'));
    res.status(200).json({ success: true, data: { college } });
  } catch (error) { next(error); }
};

const deleteCollege = async (req, res, next) => {
  try {
    await College.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'College deleted' });
  } catch (error) { next(error); }
};

module.exports = {
  getJobs, getJobRecommendations, getJob, createJob, updateJob, deleteJob,
  getCompanies, getCompanyRecommendations, getCompany, createCompany, updateCompany, deleteCompany,
  getCertifications, getCertificationRecommendations, createCertification, updateCertification, deleteCertification,
  getColleges, getCollege, createCollege, updateCollege, deleteCollege,
};
