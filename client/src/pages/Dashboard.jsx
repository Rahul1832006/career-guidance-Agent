import { useEffect, useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { MdRefresh, MdWarning } from 'react-icons/md';

import { useAuth } from '../context/AuthContext';
import { userAPI } from '../services/api';

// ── Dashboard sub-components ──────────────────────────────────────────────────
import WelcomeBanner                                    from '../components/dashboard/WelcomeBanner';
import DashboardStats, { DashboardStatsSkeleton }       from '../components/dashboard/DashboardStats';
import QuickActions                                     from '../components/dashboard/QuickActions';
import CareerMatchCard, { CareerMatchSkeleton }         from '../components/dashboard/CareerMatchCard';
import SkillProgressSection, { SkillProgressSkeleton } from '../components/dashboard/SkillProgressSection';
import RecommendedCareersSection, { RecommendedCareersSkeleton } from '../components/dashboard/RecommendedCareersSection';
import LearningProgressSection, { LearningProgressSkeleton }    from '../components/dashboard/LearningProgressSection';
import RecentActivitySection, { RecentActivitySkeleton }        from '../components/dashboard/RecentActivitySection';
import UpcomingGoalsSection, { UpcomingGoalsSkeleton }          from '../components/dashboard/UpcomingGoalsSection';

// ── Charts ────────────────────────────────────────────────────────────────────
import ActivityLineChart from '../components/charts/ActivityLineChart';
import ScoreBarChart     from '../components/charts/ScoreBarChart';

// ── Welcome banner skeleton ───────────────────────────────────────────────────
const WelcomeSkeleton = () => (
  <div className="rounded-2xl bg-gradient-to-r from-primary-600 to-secondary-700 p-6 animate-pulse">
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-white/20" />
        <div className="space-y-2">
          <div className="h-3 w-24 bg-white/20 rounded" />
          <div className="h-6 w-36 bg-white/30 rounded" />
          <div className="h-3 w-28 bg-white/20 rounded" />
        </div>
      </div>
      <div className="h-16 w-44 bg-white/20 rounded-2xl" />
    </div>
    <div className="mt-4 h-1.5 w-full bg-white/20 rounded-full" />
  </div>
);

// ── Error banner ──────────────────────────────────────────────────────────────
const ErrorBanner = ({ onRetry }) => (
  <motion.div
    className="card p-5 border-red-200 dark:border-red-900/40 bg-red-50 dark:bg-red-900/10 flex items-start gap-3"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
  >
    <MdWarning className="text-2xl text-red-500 shrink-0 mt-0.5" />
    <div className="flex-1 min-w-0">
      <p className="text-sm font-semibold text-red-700 dark:text-red-400">
        Failed to load dashboard data
      </p>
      <p className="text-xs text-red-500 dark:text-red-500/80 mt-0.5">
        Check that the backend server is running and your connection is active.
      </p>
    </div>
    <button
      onClick={onRetry}
      className="btn-secondary btn-sm shrink-0 border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30"
    >
      <MdRefresh /> Retry
    </button>
  </motion.div>
);

// ── Stable activity data (derived from real data, never random) ───────────────
const WEEK_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const buildActivityChartData = (activities) => {
  // Count activities per day-of-week from the real activity log
  const counts = Array(7).fill(0);
  if (activities?.length) {
    activities.forEach((a) => {
      const d = new Date(a.createdAt);
      // getDay(): 0=Sun, so map to Mon-first
      const idx = (d.getDay() + 6) % 7;
      counts[idx] += 1;
    });
  }
  return WEEK_LABELS.map((date, i) => ({ date, count: counts[i] }));
};

// ── Main Dashboard ────────────────────────────────────────────────────────────
const Dashboard = () => {
  const { user, profile, refreshProfile } = useAuth();

  const [dashData, setDashData]   = useState(null);
  const [loading,  setLoading]    = useState(true);
  const [error,    setError]      = useState(false);

  const fetchDashboard = () => {
    setLoading(true);
    setError(false);
    userAPI
      .getDashboardStats()
      .then((r) => {
        setDashData(r.data.data);
        setError(false);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  // Destructure API response — shape: { stats, profile, latestCareerReport,
  //   activeRoadmap, recentActivity, savedCareers, upcomingGoals }
  const stats            = dashData?.stats            ?? null;
  const latestReport     = dashData?.latestCareerReport ?? null;
  const activeRoadmap    = dashData?.activeRoadmap    ?? null;
  const recentActivity   = dashData?.recentActivity   ?? [];
  const savedCareers     = dashData?.savedCareers     ?? [];
  const upcomingGoals    = dashData?.upcomingGoals    ?? [];

  // Skill bar chart data — derived from profile skills (stable, never random)
  const skillChartData = useMemo(() => {
    const skills = profile?.skills ?? {};
    const allSkills = [
      ...(skills.programmingLanguages ?? []),
      ...(skills.technicalSkills ?? []),
    ].slice(0, 7);

    if (allSkills.length === 0) {
      // Show placeholder bars so the chart isn't empty
      return [
        { name: 'Problem Solving', score: 70 },
        { name: 'Communication',   score: 65 },
        { name: 'Teamwork',        score: 75 },
        { name: 'Adaptability',    score: 68 },
        { name: 'Critical Thinking', score: 72 },
      ];
    }

    const base = profile?.profileCompleteness ?? 60;
    return allSkills.map((skill, i) => ({
      name:  skill,
      score: Math.min(100, Math.max(30, Math.round(base + (i % 3 === 0 ? 12 : i % 3 === 1 ? -8 : 5)))),
    }));
  }, [profile]);

  // Activity line chart data — derived from real logs, never random
  const activityChartData = useMemo(
    () => buildActivityChartData(recentActivity),
    [recentActivity],
  );

  const handleGoalRefresh = () => {
    refreshProfile();
    fetchDashboard();
  };

  return (
    <div className="space-y-5 pb-4">

      {/* ── Welcome banner ── */}
      {loading ? (
        <WelcomeSkeleton />
      ) : (
        <WelcomeBanner user={user} profile={profile} stats={stats} />
      )}

      {/* ── Error banner ── */}
      {error && !loading && <ErrorBanner onRetry={fetchDashboard} />}

      {/* ── Stat cards ── */}
      {loading ? <DashboardStatsSkeleton /> : <DashboardStats stats={stats} />}

      {/* ── Quick actions ── */}
      <QuickActions />

      {/* ════════════════════════════════════════════════════════════════════
          Main content — two-column layout on large screens
          Left  (2/3): charts + skill progress + recommended careers
          Right (1/3): career match + learning progress + goals + activity
          ════════════════════════════════════════════════════════════════ */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* ── LEFT column ── */}
        <div className="lg:col-span-2 space-y-5">

          {/* Skill assessment bar chart */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-800 dark:text-white text-sm">
                Skill Assessment Overview
              </h3>
              <span className="badge badge-primary text-[11px]">Based on profile</span>
            </div>
            <ScoreBarChart
              data={skillChartData}
              dataKey="score"
              nameKey="name"
              height={220}
            />
          </div>

          {/* Weekly activity line chart */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-800 dark:text-white text-sm">
                Weekly Activity
              </h3>
              <span className="badge badge-info text-[11px]">This Week</span>
            </div>
            <ActivityLineChart
              data={activityChartData}
              dataKey="count"
              nameKey="date"
              height={200}
              area
            />
          </div>

          {/* Skill progress bars */}
          {loading
            ? <SkillProgressSkeleton />
            : <SkillProgressSection profile={profile} />}

          {/* Recommended careers */}
          {loading
            ? <RecommendedCareersSkeleton />
            : (
              <RecommendedCareersSection
                report={latestReport}
                savedCareers={savedCareers}
              />
            )}
        </div>

        {/* ── RIGHT column ── */}
        <div className="space-y-5">

          {/* Career match gauge */}
          {loading
            ? <CareerMatchSkeleton />
            : <CareerMatchCard report={latestReport} />}

          {/* Learning / roadmap progress */}
          {loading
            ? <LearningProgressSkeleton />
            : <LearningProgressSection roadmap={activeRoadmap} />}

          {/* Upcoming goals */}
          {loading
            ? <UpcomingGoalsSkeleton />
            : (
              <UpcomingGoalsSection
                goals={upcomingGoals}
                onRefresh={handleGoalRefresh}
              />
            )}

          {/* Recent activity */}
          {loading
            ? <RecentActivitySkeleton />
            : <RecentActivitySection activities={recentActivity} />}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
