import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { MdAutoAwesome } from 'react-icons/md';

const FEATURES = [
  { emoji: '🎯', text: 'Personalized AI career recommendations' },
  { emoji: '📊', text: 'Skill gap analysis and learning plans' },
  { emoji: '🤖', text: '24/7 AI career advisor chatbot' },
  { emoji: '📄', text: 'ATS-optimized resume analyzer & builder' },
  { emoji: '🗺️', text: 'Custom 30-day to 1-year roadmaps' },
];

const AuthLayout = () => {
  const { isAuthenticated, loading, user } = useAuth();
  const location = useLocation();

  // Show a full-screen loader while the session is being restored
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-600 to-secondary-700">
        <div className="text-white text-center">
          <div className="w-12 h-12 border-4 border-white/30 border-t-white rounded-full animate-spin mx-auto mb-4" />
          <p className="text-lg font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  // If already authenticated, redirect away from auth pages
  if (isAuthenticated) {
    const destination = user?.role === 'admin' ? '/admin' : '/dashboard';
    return <Navigate to={destination} replace />;
  }

  return (
    <div className="min-h-screen flex">

      {/* ── Left branding panel (desktop only) ── */}
      <div className="hidden lg:flex lg:w-[52%] xl:w-1/2 bg-gradient-to-br from-primary-600 via-primary-700 to-secondary-700 flex-col justify-between p-12 relative overflow-hidden">

        {/* Decorative circles */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[80, 120, 160, 200, 240, 280].map((size, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full bg-white/10"
              style={{
                width: size,
                height: size,
                top:  `${8  + i * 11}%`,
                left: `${-4 + i * 14}%`,
              }}
              animate={{ y: [0, -12, 0], rotate: [0, 180, 360] }}
              transition={{
                duration: 7 + i,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: i * 0.6,
              }}
            />
          ))}
        </div>

        {/* Logo */}
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <MdAutoAwesome className="text-2xl text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white leading-tight">Career Guidance</h1>
              <p className="text-primary-200 text-sm">AI-Powered Advisor</p>
            </div>
          </div>
        </div>

        {/* Hero copy + features */}
        <div className="relative z-10 space-y-7">
          <div>
            <h2 className="text-4xl font-bold text-white leading-tight mb-3">
              Your AI-Powered<br />Career Companion
            </h2>
            <p className="text-primary-100 text-lg leading-relaxed">
              Get personalized career recommendations, skill analysis, and
              learning roadmaps powered by Gemini AI.
            </p>
          </div>

          <div className="space-y-3">
            {FEATURES.map((f, i) => (
              <motion.div
                key={i}
                className="flex items-center gap-3 text-white/90"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 + i * 0.1, duration: 0.4 }}
              >
                <span className="text-2xl">{f.emoji}</span>
                <span className="text-sm font-medium">{f.text}</span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10 text-primary-200 text-sm">
          © {new Date().getFullYear()} Career Guidance Agent. All rights reserved.
        </div>
      </div>

      {/* ── Right form panel ── */}
      <div className="flex-1 flex items-center justify-center p-6 bg-gray-50 dark:bg-dark-950 overflow-y-auto">
        <motion.div
          className="w-full max-w-md py-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          {/* Mobile logo (shown only on small screens) */}
          <div className="flex lg:hidden items-center gap-2 mb-8 justify-center">
            <div className="w-10 h-10 rounded-xl bg-primary-600 flex items-center justify-center">
              <MdAutoAwesome className="text-xl text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900 dark:text-white">
              Career Guidance Agent
            </span>
          </div>

          {/* Page content */}
          <Outlet />
        </motion.div>
      </div>
    </div>
  );
};

export default AuthLayout;
