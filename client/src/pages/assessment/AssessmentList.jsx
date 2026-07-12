import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MdQuiz, MdAutoAwesome, MdHistory, MdArrowForward,
  MdCheckCircle, MdStar, MdTrendingUp, MdRefresh,
} from 'react-icons/md';
import api, { assessmentAPI } from '../../services/api';
import useApi from '../../hooks/useApi';
import PageHeader from '../../components/ui/PageHeader';
import EmptyState from '../../components/ui/EmptyState';
import Badge from '../../components/ui/Badge';
import { Spinner } from '../../components/ui/LoadingSpinner';
import { ASSESSMENT_CATEGORIES } from '../../utils/constants';
import toast from 'react-hot-toast';
import clsx from 'clsx';

// ── Helpers ───────────────────────────────────────────────────────────────────

const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

const scoreVariant = (pct) => {
  if (pct >= 80) return 'success';
  if (pct >= 60) return 'warning';
  return 'danger';
};

// ── Past result card ──────────────────────────────────────────────────────────

const ResultCard = ({ result, onView }) => (
  <motion.div
    whileHover={{ y: -2 }}
    className="card p-4 cursor-pointer hover:shadow-card-lg transition-all"
    onClick={() => onView(result._id)}
  >
    <div className="flex items-start justify-between gap-3">
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-gray-800 dark:text-white text-sm truncate">
          {result.assessment?.title || 'Career Assessment'}
        </p>
        <p className="text-xs text-gray-400 mt-0.5">{formatDate(result.createdAt)}</p>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
          {result.totalScore} / {result.maxScore} marks
        </p>
      </div>
      <div className="flex flex-col items-end gap-1.5 shrink-0">
        <Badge variant={scoreVariant(result.percentage)}>{result.percentage}%</Badge>
        {result.passed
          ? <Badge variant="success" dot>Passed</Badge>
          : <Badge variant="danger" dot>Not Passed</Badge>
        }
      </div>
    </div>
  </motion.div>
);

// ── Category selector card ────────────────────────────────────────────────────

const CategoryCard = ({ cat, selected, onSelect }) => (
  <button
    type="button"
    onClick={() => onSelect(cat.key)}
    className={clsx(
      'flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all text-center',
      selected
        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
        : 'border-gray-200 dark:border-dark-600 hover:border-primary-300 dark:hover:border-primary-700 hover:bg-gray-50 dark:hover:bg-dark-700'
    )}
  >
    <span className={clsx('w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold', cat.bg, cat.color)}>
      {cat.label.charAt(0)}
    </span>
    <span className={clsx('text-xs font-medium leading-tight', selected ? 'text-primary-700 dark:text-primary-300' : 'text-gray-600 dark:text-gray-400')}>
      {cat.label}
    </span>
  </button>
);

// ═══════════════════════════════════════════════════════════════════════════════
// Page
// ═══════════════════════════════════════════════════════════════════════════════

const AssessmentList = () => {
  const navigate = useNavigate();

  const [assessments,    setAssessments]    = useState([]);
  const [pastResults,    setPastResults]    = useState([]);
  const [listLoading,    setListLoading]    = useState(true);
  const [resultsLoading, setResultsLoading] = useState(true);
  const [selectedCat,    setSelectedCat]    = useState('general');
  const [generating,     setGenerating]     = useState(false);

  const { execute: fetchList }    = useApi(assessmentAPI.getAll,    { showError: true });
  const { execute: fetchResults } = useApi(assessmentAPI.getResults, { showError: false });

  // Load available assessments
  const loadAssessments = useCallback(async () => {
    setListLoading(true);
    try {
      const res = await fetchList();
      setAssessments(res?.data?.data || []);
    } catch {
      // toast shown by useApi
    } finally {
      setListLoading(false);
    }
  }, [fetchList]);

  // Load past results
  const loadResults = useCallback(async () => {
    setResultsLoading(true);
    try {
      const res = await fetchResults();
      setPastResults(res?.data?.results || []);
    } catch {
      // non-critical
    } finally {
      setResultsLoading(false);
    }
  }, [fetchResults]);

  useEffect(() => {
    loadAssessments();
    loadResults();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Generate a fresh AI assessment then navigate to it
  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const res = await api.post('/assessment/generate', {
        category: selectedCat,
        count: 10,
      });
      const { assessmentId } = res.data?.data || {};
      if (!assessmentId) throw new Error('No assessment ID returned');
      toast.success('Assessment generated! Starting now…');
      navigate(`/assessment/${assessmentId}`);
    } catch (err) {
      toast.error(err?.response?.data?.message || err.message || 'Generation failed. Try again.');
    } finally {
      setGenerating(false);
    }
  };

  const handleTake = (id) => navigate(`/assessment/${id}`);
  const handleView = (id) => navigate(`/assessment/result/${id}`);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Career Assessment"
        subtitle="Test your aptitude, skills, and get a personalised career recommendation"
        icon={MdQuiz}
        gradient
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ── LEFT: Generate + available assessments ───────────────────── */}
        <div className="lg:col-span-2 space-y-5">

          {/* Generate card */}
          <div className="card p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center">
                <MdAutoAwesome className="text-white text-lg" />
              </div>
              <div>
                <h2 className="font-semibold text-gray-800 dark:text-white text-sm">Generate AI Assessment</h2>
                <p className="text-xs text-gray-400 mt-0.5">10 questions · ~20 minutes · Personalised recommendation</p>
              </div>
            </div>

            {/* Category picker */}
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
              Choose a focus area
            </p>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mb-5">
              {/* "General" option */}
              <button
                type="button"
                onClick={() => setSelectedCat('general')}
                className={clsx(
                  'flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all text-center',
                  selectedCat === 'general'
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                    : 'border-gray-200 dark:border-dark-600 hover:border-primary-300 dark:hover:border-primary-700 hover:bg-gray-50 dark:hover:bg-dark-700'
                )}
              >
                <span className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-dark-700 flex items-center justify-center text-sm font-bold text-gray-600 dark:text-gray-400">
                  ✦
                </span>
                <span className={clsx('text-xs font-medium leading-tight', selectedCat === 'general' ? 'text-primary-700 dark:text-primary-300' : 'text-gray-600 dark:text-gray-400')}>
                  General
                </span>
              </button>
              {ASSESSMENT_CATEGORIES.map((cat) => (
                <CategoryCard
                  key={cat.key}
                  cat={cat}
                  selected={selectedCat === cat.key}
                  onSelect={setSelectedCat}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={handleGenerate}
              disabled={generating}
              className="btn-primary w-full flex items-center justify-center gap-2 py-3"
            >
              {generating ? (
                <>
                  <Spinner size="xs" />
                  Generating with Gemini AI…
                </>
              ) : (
                <>
                  <MdAutoAwesome /> Generate &amp; Start Assessment
                </>
              )}
            </button>
          </div>

          {/* Available (pre-existing) assessments */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-800 dark:text-white text-sm flex items-center gap-2">
                <MdQuiz className="text-primary-500" /> Available Assessments
              </h2>
              <button
                onClick={loadAssessments}
                className="btn-ghost btn-sm flex items-center gap-1 text-xs"
              >
                <MdRefresh className="text-base" /> Refresh
              </button>
            </div>

            {listLoading ? (
              <div className="flex justify-center py-10"><Spinner size="md" /></div>
            ) : assessments.length === 0 ? (
              <EmptyState
                icon={MdQuiz}
                title="No assessments yet"
                description="Generate an AI assessment above to get started."
              />
            ) : (
              <div className="space-y-3">
                {assessments.map((a) => (
                  <div
                    key={a._id}
                    className="flex items-center justify-between gap-4 p-4 rounded-xl border border-gray-100 dark:border-dark-700 hover:bg-gray-50 dark:hover:bg-dark-700/50 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-800 dark:text-white text-sm truncate">{a.title}</p>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <Badge variant="primary">{a.questions?.length || 0} Qs</Badge>
                        <Badge variant="info">{a.duration} min</Badge>
                        <Badge variant="gray">{a.totalMarks} marks</Badge>
                      </div>
                    </div>
                    <button
                      onClick={() => handleTake(a._id)}
                      className="btn-primary btn-sm flex items-center gap-1.5 shrink-0"
                    >
                      Start <MdArrowForward />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── RIGHT: Stats + Past results ──────────────────────────────── */}
        <div className="space-y-5">
          {/* Quick stats */}
          <div className="card p-5 space-y-4">
            <h2 className="font-semibold text-gray-800 dark:text-white text-sm flex items-center gap-2">
              <MdTrendingUp className="text-primary-500" /> Your Stats
            </h2>
            {[
              { label: 'Assessments Taken', value: pastResults.length },
              { label: 'Passed',            value: pastResults.filter((r) => r.passed).length },
              { label: 'Best Score',        value: pastResults.length ? Math.max(...pastResults.map((r) => r.percentage)) + '%' : '—' },
              { label: 'Avg Score',         value: pastResults.length ? Math.round(pastResults.reduce((s, r) => s + r.percentage, 0) / pastResults.length) + '%' : '—' },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between items-center text-sm">
                <span className="text-gray-500 dark:text-gray-400">{label}</span>
                <span className="font-semibold text-gray-800 dark:text-white">{value}</span>
              </div>
            ))}
          </div>

          {/* Past results */}
          <div className="card p-5">
            <h2 className="font-semibold text-gray-800 dark:text-white text-sm flex items-center gap-2 mb-4">
              <MdHistory className="text-primary-500" /> Past Results
            </h2>
            {resultsLoading ? (
              <div className="flex justify-center py-6"><Spinner size="sm" /></div>
            ) : pastResults.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-6">No results yet.</p>
            ) : (
              <div className="space-y-3">
                {pastResults.slice(0, 5).map((r) => (
                  <ResultCard key={r._id} result={r} onView={handleView} />
                ))}
                {pastResults.length > 5 && (
                  <p className="text-xs text-gray-400 text-center">
                    +{pastResults.length - 5} more results
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssessmentList;
