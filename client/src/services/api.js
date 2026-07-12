import axios from 'axios';
import toast from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
});

// Request interceptor — attach token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — handle global errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || error.message || 'Something went wrong';
    const status  = error.response?.status;

    if (status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Avoid redirect loop on auth pages
      if (!window.location.pathname.startsWith('/login') &&
          !window.location.pathname.startsWith('/signup')) {
        window.location.href = '/login';
      }
    } else if (status === 429) {
      toast.error('Too many requests. Please slow down.');
    } else if (status >= 500) {
      toast.error('Server error. Please try again later.');
    }

    return Promise.reject({ message, status, data: error.response?.data });
  }
);

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authAPI = {
  signup:               (data) => api.post('/auth/signup', data),
  login:                (data) => api.post('/auth/login', data),
  logout:               ()     => api.post('/auth/logout'),
  getMe:                ()     => api.get('/auth/me'),
  forgotPassword:       (data) => api.post('/auth/forgot-password', data),
  resetPassword:        (token, data) => api.put(`/auth/reset-password/${token}`, data),
  changePassword:       (data) => api.put('/auth/change-password', data),
  verifyEmail:          (token) => api.get(`/auth/verify-email/${token}`),
  resendVerification:   (data) => api.post('/auth/resend-verification', data),
};

// ── User ──────────────────────────────────────────────────────────────────────
export const userAPI = {
  getProfile:        ()     => api.get('/user/profile'),
  updateUser:        (data) => api.put('/user/update', data),
  updateProfile:     (data) => api.put('/user/profile', data),
  uploadAvatar:      (form) => api.post('/user/avatar', form, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getDashboardStats: ()     => api.get('/user/dashboard-stats'),
  getActivity:       (p)    => api.get('/user/activity', { params: p }),
  addGoal:           (data) => api.post('/user/goals', data),
  updateGoal:        (id, data) => api.put(`/user/goals/${id}`, data),
  deleteGoal:        (id)   => api.delete(`/user/goals/${id}`),
  saveCareer:        (data) => api.post('/user/saved-careers', data),
};

// ── AI ────────────────────────────────────────────────────────────────────────
export const aiAPI = {
  generateCareerReport:      (data) => api.post('/ai/career-recommendation', data),
  getCareerReports:          ()     => api.get('/ai/career-reports'),
  getCareerReport:           (id)   => api.get(`/ai/career-reports/${id}`),
  generateRoadmap:           (data) => api.post('/ai/roadmap', data),
  getRoadmaps:               ()     => api.get('/ai/roadmaps'),
  getRoadmap:                (id)   => api.get(`/ai/roadmaps/${id}`),
  updateTask:                (rid, tid, data) => api.put(`/ai/roadmaps/${rid}/tasks/${tid}`, data),
  analyzeSkillGap:           (data) => api.post('/ai/skill-gap', data),
  getSkillGaps:              ()     => api.get('/ai/skill-gaps'),
  generateInterview:         (data) => api.post('/ai/interview', data),
  getCollegeRecommendations: (data) => api.post('/ai/college-recommendations', data),
  getMotivation:             ()     => api.get('/ai/motivation'),
};

// ── Assessment ────────────────────────────────────────────────────────────────
export const assessmentAPI = {
  getAll:    (params) => api.get('/assessment', { params }),
  getOne:    (id)     => api.get(`/assessment/${id}`),
  submit:    (id, data) => api.post(`/assessment/${id}/submit`, data),
  getResults:()       => api.get('/assessment/results'),
  getResult: (id)     => api.get(`/assessment/results/${id}`),
  create:    (data)   => api.post('/assessment', data),
  update:    (id, data) => api.put(`/assessment/${id}`, data),
  delete:    (id)     => api.delete(`/assessment/${id}`),
};

// ── Resume ────────────────────────────────────────────────────────────────────
export const resumeAPI = {
  analyze:        (form) => api.post('/resume/analyze', form, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getAnalysis:    ()     => api.get('/resume/analysis'),
  saveBuilt:      (data) => api.post('/resume/builder', data),
  getBuilt:       ()     => api.get('/resume/builder'),
  updateTemplate: (data) => api.put('/resume/template', data),
  getAll:         ()     => api.get('/resume'),
};

// ── Chat ──────────────────────────────────────────────────────────────────────
export const chatAPI = {
  send:          (data) => api.post('/chat/message', data),
  getAll:        ()     => api.get('/chat'),
  getOne:        (id)   => api.get(`/chat/${id}`),
  delete:        (id)   => api.delete(`/chat/${id}`),
  clearMessages: (id)   => api.delete(`/chat/${id}/messages`),
};

// ── Jobs ──────────────────────────────────────────────────────────────────────
export const jobAPI = {
  getAll:           (params) => api.get('/jobs', { params }),
  getRecommended:   ()       => api.get('/jobs/recommendations'),
  getOne:           (id)     => api.get(`/jobs/${id}`),
  create:           (data)   => api.post('/jobs', data),
  update:           (id, d)  => api.put(`/jobs/${id}`, d),
  delete:           (id)     => api.delete(`/jobs/${id}`),
};

// ── Companies ─────────────────────────────────────────────────────────────────
export const companyAPI = {
  getAll:         (params) => api.get('/companies', { params }),
  getRecommended: ()       => api.get('/companies/recommendations'),
  getOne:         (id)     => api.get(`/companies/${id}`),
  create:         (data)   => api.post('/companies', data),
  update:         (id, d)  => api.put(`/companies/${id}`, d),
  delete:         (id)     => api.delete(`/companies/${id}`),
};

// ── Certifications ────────────────────────────────────────────────────────────
export const certificationAPI = {
  getAll:         (params) => api.get('/certifications', { params }),
  getRecommended: ()       => api.get('/certifications/recommendations'),
  create:         (data)   => api.post('/certifications', data),
  update:         (id, d)  => api.put(`/certifications/${id}`, d),
  delete:         (id)     => api.delete(`/certifications/${id}`),
};

// ── Colleges ──────────────────────────────────────────────────────────────────
export const collegeAPI = {
  getAll:  (params) => api.get('/colleges', { params }),
  getOne:  (id)     => api.get(`/colleges/${id}`),
  create:  (data)   => api.post('/colleges', data),
  update:  (id, d)  => api.put(`/colleges/${id}`, d),
  delete:  (id)     => api.delete(`/colleges/${id}`),
};

// ── Notifications ─────────────────────────────────────────────────────────────
export const notificationAPI = {
  getAll:       (p) => api.get('/notifications', { params: p }),
  getUnread:    ()  => api.get('/notifications/unread-count'),
  markRead:     (id)=> api.put(`/notifications/${id}/read`),
  markAllRead:  ()  => api.put('/notifications/read-all'),
  delete:       (id)=> api.delete(`/notifications/${id}`),
  deleteAll:    ()  => api.delete('/notifications'),
};

// ── Admin ─────────────────────────────────────────────────────────────────────
export const adminAPI = {
  getStats:     ()       => api.get('/admin/stats'),
  getAnalytics: ()       => api.get('/admin/analytics'),
  getUsers:     (params) => api.get('/admin/users', { params }),
  getUser:      (id)     => api.get(`/admin/users/${id}`),
  updateUser:   (id, d)  => api.put(`/admin/users/${id}`, d),
  deleteUser:   (id)     => api.delete(`/admin/users/${id}`),
  toggleStatus: (id)     => api.put(`/admin/users/${id}/toggle-status`),
  broadcast:    (data)   => api.post('/admin/notifications/broadcast', data),
  exportData:   (type)   => api.get(`/admin/export/${type}`),
};

export default api;
