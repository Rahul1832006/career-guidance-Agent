import { Routes, Route, Navigate } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import LoadingSpinner from './components/ui/LoadingSpinner';
import AuthLayout from './layouts/AuthLayout';
import DashboardLayout from './layouts/DashboardLayout';

// ── Auth pages ─────────────────────────────────────────────────────────────
const Login          = lazy(() => import('./pages/auth/Login'));
const Signup         = lazy(() => import('./pages/auth/Signup'));
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword'));
const ResetPassword  = lazy(() => import('./pages/auth/ResetPassword'));
const VerifyEmail    = lazy(() => import('./pages/auth/VerifyEmail'));

// ── Public ─────────────────────────────────────────────────────────────────
const Landing        = lazy(() => import('./pages/Landing'));

// ── Student pages (phase-2 onwards) ───────────────────────────────────────
const Dashboard      = lazy(() => import('./pages/Dashboard'));
const Profile        = lazy(() => import('./pages/Profile'));
const Settings       = lazy(() => import('./pages/Settings'));

// ── Coming-soon wrapper for unbuilt routes ─────────────────────────────────
const ComingSoon      = lazy(() => import('./pages/ComingSoon'));

// ── Phase-3 AI pages ────────────────────────────────────────────────────────
const CareerGuidance = lazy(() => import('./pages/CareerGuidance'));

// ── Phase-3 chatbot ──────────────────────────────────────────────────────────
const AIChatbot      = lazy(() => import('./pages/AIChatbot'));

// ── Phase-4 Assessment ───────────────────────────────────────────────────────
const AssessmentList   = lazy(() => import('./pages/assessment/AssessmentList'));
const AssessmentTake   = lazy(() => import('./pages/assessment/AssessmentTake'));
const AssessmentResult = lazy(() => import('./pages/assessment/AssessmentResult'));

// ── Phase-7 tools ────────────────────────────────────────────────────────────
const ResumeBuilder  = lazy(() => import('./pages/ResumeBuilder'));

const Fallback = () => <LoadingSpinner fullPage text="Loading..." />;

const App = () => (
  <Suspense fallback={<Fallback />}>
    <Routes>
      {/* Public */}
      <Route path="/" element={<Landing />} />

      {/* Auth routes – redirects if already authenticated */}
      <Route element={<AuthLayout />}>
        <Route path="/login"                  element={<Login />} />
        <Route path="/signup"                 element={<Signup />} />
        <Route path="/forgot-password"        element={<ForgotPassword />} />
        <Route path="/reset-password/:token"  element={<ResetPassword />} />
      </Route>

      {/* Email verification – standalone page, no layout wrapper */}
      <Route path="/verify-email/:token" element={<VerifyEmail />} />

      {/* Protected student routes */}
      <Route element={<DashboardLayout />}>
        <Route path="/dashboard"        element={<Dashboard />} />
        <Route path="/profile"          element={<Profile />} />
        <Route path="/settings"         element={<Settings />} />

        {/* Phase 3+ routes – fully built pages will replace ComingSoon */}
        <Route path="/career-guidance"  element={<CareerGuidance />} />
        <Route path="/skill-gap"        element={<ComingSoon title="Skill Gap Analysis"    phase={3} />} />
        <Route path="/roadmap"          element={<ComingSoon title="Learning Roadmap"      phase={3} />} />
        <Route path="/chatbot"          element={<AIChatbot />} />
        <Route path="/assessment"            element={<AssessmentList />} />
        <Route path="/assessment/:id"        element={<AssessmentTake />} />
        <Route path="/assessment/result/:id" element={<AssessmentResult />} />
        <Route path="/resume-analyzer"  element={<ComingSoon title="Resume Analyzer"      phase={6} />} />
        <Route path="/resume-builder"   element={<ResumeBuilder />} />
        <Route path="/interview-prep"   element={<ComingSoon title="Interview Preparation" phase={8} />} />
        <Route path="/coding-practice"  element={<ComingSoon title="Coding Practice"      phase={8} />} />
        <Route path="/jobs"             element={<ComingSoon title="Job Recommendations"  phase={5} />} />
        <Route path="/companies"        element={<ComingSoon title="Companies"            phase={5} />} />
        <Route path="/colleges"         element={<ComingSoon title="College Recommendations" phase={5} />} />
        <Route path="/certifications"   element={<ComingSoon title="Certifications"       phase={5} />} />
        <Route path="/analytics"        element={<ComingSoon title="Analytics Dashboard"  phase={5} />} />
      </Route>

      {/* Protected admin routes */}
      <Route element={<DashboardLayout adminOnly />}>
        <Route path="/admin"                    element={<ComingSoon title="Admin Dashboard"     phase={9} />} />
        <Route path="/admin/users"              element={<ComingSoon title="Manage Users"        phase={9} />} />
        <Route path="/admin/assessments"        element={<ComingSoon title="Manage Assessments"  phase={9} />} />
        <Route path="/admin/jobs"               element={<ComingSoon title="Manage Jobs"         phase={9} />} />
        <Route path="/admin/analytics"          element={<ComingSoon title="Admin Analytics"     phase={9} />} />
        <Route path="/admin/notifications"      element={<ComingSoon title="Send Notifications"  phase={9} />} />
      </Route>

      {/* 404 */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </Suspense>
);

export default App;
