import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MdEmojiEvents, MdTrendingUp, MdCheckCircle, MdCancel,
  MdLightbulb, MdArrowForward, MdQuiz, MdStar, MdRefresh,
  MdThumbUp, MdThumbDown,
} from 'react-icons/md';
import { assessmentAPI } from '../../services/api';
import useApi from '../../hooks/useApi';
import PageHeader from '../../components/ui/PageHeader';
import ProgressBar from '../../components/ui/ProgressBar';
import Badge from '../../components/ui/Badge';
import { Spinner } from '../../components/ui/LoadingSpinner';
import { ASSESSMENT_CATEGORIES } from '../../utils/constants';
import clsx from 'clsx';

// ── Helpers ───────────────────────────────────────────────────────────────────

const scoreVariant = (pct) => {
  if (pct >= 80) return 'success';
  if (pct >= 60) return 'warning';
  return 'danger';
};

const scoreLabel = (pct) => {
  if (pct >= 90) return 'Outstanding';
  if (pct >= 80) return 'Excellent';
  if (pct >= 70) return 'Good';
  if (pct >= 60) return 'Average';
  if (pct >= 40) return 'Below Average';
  return 'Needs Improvement';
};

/**
 * Derive a career recommendation from the category scores and the
 * assessment report that was already generated server-side.
 */
const buildCareerRecommendation = (result) => {
  const pct      = result.percentage;
  const cats     = result.categoryScores || [];
  const best     = [...cats].sort((a, b) => b.percentage - a.percentage);
  const topCats  = best.slice(0, 3).map((c) => c.category.replace(/_/g, ' '));

  if (pct >= 80) {
    return {
      title:       'Strong Career Prospects',
      description: `Excellent performance! Your strengths in ${topCats.join(', ')} position you well for leadership, technical, and strategic roles. Consider careers in ${topCats.includes('programming') ? 'Software Engineering, Data Science, or AI/ML' : 'Management, Consulting, or Product Management'}.`,
      careers:     topCats.includes('programming')
        ? ['Software Engineer', 'Data Scientist', 'AI Engineer', 'Tech Lead']
        : ['Product Manager', 'Business Analyst', 'Management Consultant', 'Project Manager'],
    };
  }
  if (pct >= 60) {
    return {
      title:       'Good Foundation — Keep Building',
      description: `Solid performance with room to grow. Your strengths in ${topCats.join(', ')} suggest good potential. Focus on strengthening your weaker areas to unlock more career options.`,
      careers:     ['Junior Developer', 'Business Analyst', 'HR Executive', 'Marketing Executive', 'Operations Manager'],
    };
  }
  return {
    title:       'Growth Opportunity Ahead',
    description: `Every expert was once a beginner. Your results highlight clear areas for improvement. Commit to 30 days of focused practice and retake the assessment to track your progress.`,
    careers:     ['Trainee Engineer', 'Customer Success', 'Content Creator', 'Sales Executive', 'Administrative Executive'],
  };
};

// ── Score ring ────────────────────────────────────────────────────────────────

const ScoreRing = ({ pct }) => {
  const radius       = 44;
  const circumference = 2 * Math.PI * radius;
  const offset       = circumference - (pct / 100) * circumference;
  const color        = pct >= 80 ? '#10b981' : pct >= 60 ? '#f59e0b' : '#ef4444';

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width="112" height="112" className="-rotate-90">
        <circle cx="56" cy="56" r={radius} strokeWidth="10" fill="none" stroke="#e5e7eb" className="dark:stroke-dark-600" />
        <motion.circle
          cx="56" cy="56" r={radius}
          strokeWidth="10" fill="none"
          stroke={color}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.4, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-3xl font-bold text-gray-900 dark:text-white">{pct}</span>
        <span className="text-[10px] text-gray-400 font-medium">/ 100</span>
      </div>
    </div>
  );
};

// ── Category breakdown row ────────────────────────────────────────────────────

const CategoryRow = ({ catScore }) => {
  const meta  = ASSESSMENT_CATEGORIES.find((c) => c.key === catScore.category);
  const label = meta?.label || catScore.category.replace(/_/g, ' ');

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <span className="text-gray-700 dark:text-gray-300 font-medium">{label}</span>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">{catScore.score}/{catScore.maxScore}</span>
          <Badge variant={scoreVariant(catScore.percentage)}>{catScore.percentage}%</Badge>
        </div>
      </div>
      <ProgressBar value={catScore.score} max={catScore.maxScore} showPercent={false} size="sm" />
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// Page
// ═══════════════════════════════════════════════════════════════════════════════

const AssessmentResult = () => {
  const { id }   = useParams();
  const navigate = useNavigate();

  const [result,      setResult]      = useState(null);
  const [pageLoading, setPageLoading] = useState(true);

  const { execute: fetchResult } = useApi(assessmentAPI.getResult, { showError: true });

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetchResult(id);
        setResult(res?.data?.result);
      } catch {
        navigate('/assessment', { replace: true });
      } finally {
        setPageLoading(false);
      }
    };
    load();
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (pageLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Spinner size="lg" />
        <p className="text-gray-500 dark:text-gray-400 text-sm">Loading your result…</p>
      </div>
    );
  }

  if (!result) return null;

  const pct        = result.percentage;
  const rec        = buildCareerRecommendation(result);
  const strengths  = result.report?.strengths  || [];
  const weaknesses = result.report?.weaknesses || [];
  const suggestions = result.report?.suggestions || [];
  const catScores  = result.categoryScores || [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Assessment Result"
        subtitle="Your performance analysis and career recommendation"
        icon={MdEmojiEvents}
        gradient
      >
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('/assessment')}
            className="btn-secondary btn-sm flex items-center gap-1.5"
          >
            <MdQuiz className="text-base" /> Take Another
          </button>
        </div>
      </PageHeader>

      {/* ── Hero score card ───────────────────────────────────────────── */}
      <div className="card p-6 bg-gradient-to-br from-primary-50 to-secondary-50 dark:from-primary-900/20 dark:to-secondary-900/20 border-primary-100 dark:border-primary-800">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <ScoreRing pct={pct} />

          <div className="flex-1 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-2">
              <Badge variant={scoreVariant(pct)}>{scoreLabel(pct)}</Badge>
              {result.passed
                ? <Badge variant="success" dot>Passed</Badge>
                : <Badge variant="danger" dot>Not Passed</Badge>
              }
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
              {result.totalScore} / {result.maxScore} marks
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">{result.report?.summary}</p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4 text-center sm:text-right">
            {[
              { label: 'Score',    value: `${pct}%` },
              { label: 'Time',     value: result.timeTaken ? `${result.timeTaken} min` : '—' },
              { label: 'Correct',  value: result.answers?.filter((a) => a.isCorrect).length ?? '—' },
              { label: 'Wrong',    value: result.answers?.filter((a) => !a.isCorrect).length ?? '—' },
            ].map(({ label, value }) => (
              <div key={label} className="bg-white/60 dark:bg-dark-800/60 rounded-xl px-4 py-2">
                <p className="text-xs text-gray-400">{label}</p>
                <p className="text-lg font-bold text-gray-900 dark:text-white">{value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Category breakdown ────────────────────────────────────────── */}
      {catScores.length > 0 && (
        <div className="card p-6">
          <h3 className="font-semibold text-gray-800 dark:text-white flex items-center gap-2 mb-5 text-sm">
            <MdTrendingUp className="text-primary-500 text-base" /> Category Breakdown
          </h3>
          <div className="space-y-4">
            {catScores.map((cs) => (
              <CategoryRow key={cs.category} catScore={cs} />
            ))}
          </div>
        </div>
      )}

      {/* ── Strengths & Weaknesses ────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Strengths */}
        <div className="card p-5">
          <h3 className="font-semibold text-gray-800 dark:text-white flex items-center gap-2 mb-4 text-sm">
            <MdThumbUp className="text-green-500 text-base" /> Strengths
          </h3>
          {strengths.length === 0 ? (
            <p className="text-sm text-gray-400">Keep practising to build more strengths.</p>
          ) : (
            <ul className="space-y-2">
              {strengths.map((s, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <MdCheckCircle className="text-green-500 shrink-0" />
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Weaknesses */}
        <div className="card p-5">
          <h3 className="font-semibold text-gray-800 dark:text-white flex items-center gap-2 mb-4 text-sm">
            <MdThumbDown className="text-orange-500 text-base" /> Areas to Improve
          </h3>
          {weaknesses.length === 0 ? (
            <p className="text-sm text-green-600 dark:text-green-400 flex items-center gap-1.5">
              <MdCheckCircle /> No major weak areas found!
            </p>
          ) : (
            <ul className="space-y-2">
              {weaknesses.map((w, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                  <MdCancel className="text-orange-500 shrink-0" />
                  {w.charAt(0).toUpperCase() + w.slice(1)}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* ── Career recommendation ─────────────────────────────────────── */}
      <div className="card p-6 bg-gradient-to-br from-primary-50 to-secondary-50 dark:from-primary-900/10 dark:to-secondary-900/10 border-primary-100 dark:border-primary-800/50">
        <div className="flex items-start gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center shrink-0">
            <MdLightbulb className="text-white text-lg" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-800 dark:text-white">{rec.title}</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 leading-relaxed">{rec.description}</p>
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
            Recommended Career Paths
          </p>
          <div className="flex flex-wrap gap-2">
            {rec.careers.map((c) => (
              <span
                key={c}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-dark-800 border border-primary-200 dark:border-primary-700 rounded-xl text-sm font-medium text-primary-700 dark:text-primary-300"
              >
                <MdStar className="text-yellow-400 text-base" /> {c}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ── Suggestions ───────────────────────────────────────────────── */}
      {suggestions.length > 0 && (
        <div className="card p-6">
          <h3 className="font-semibold text-gray-800 dark:text-white flex items-center gap-2 mb-4 text-sm">
            <MdArrowForward className="text-primary-500 text-base" /> Action Suggestions
          </h3>
          <ul className="space-y-3">
            {suggestions.map((s, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm text-gray-700 dark:text-gray-300">
                <span className="w-5 h-5 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {i + 1}
                </span>
                {s}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* ── Actions ───────────────────────────────────────────────────── */}
      <div className="flex flex-wrap gap-3 justify-end pb-4">
        <button
          onClick={() => navigate('/assessment')}
          className="btn-secondary flex items-center gap-2"
        >
          <MdRefresh /> Take Another Assessment
        </button>
        <button
          onClick={() => navigate('/career-guidance')}
          className="btn-primary flex items-center gap-2"
        >
          <MdTrendingUp /> AI Career Guidance
        </button>
      </div>
    </div>
  );
};

export default AssessmentResult;
