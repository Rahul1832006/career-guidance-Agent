import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MdQuiz, MdArrowBack, MdArrowForward, MdCheckCircle,
  MdTimer, MdWarning, MdSend,
} from 'react-icons/md';
import { assessmentAPI } from '../../services/api';
import useApi from '../../hooks/useApi';
import ProgressBar from '../../components/ui/ProgressBar';
import Badge from '../../components/ui/Badge';
import { Spinner } from '../../components/ui/LoadingSpinner';
import toast from 'react-hot-toast';
import clsx from 'clsx';

// ── Timer hook ────────────────────────────────────────────────────────────────

const useTimer = (durationMinutes, onExpire) => {
  const [secondsLeft, setSecondsLeft] = useState(durationMinutes * 60);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (durationMinutes <= 0) return;
    intervalRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(intervalRef.current);
          onExpire();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [durationMinutes]); // eslint-disable-line react-hooks/exhaustive-deps

  const stop = () => clearInterval(intervalRef.current);

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');
  const isLow = secondsLeft <= 120; // last 2 minutes

  return { display: `${mm}:${ss}`, isLow, stop, secondsLeft };
};

// ── Option button ─────────────────────────────────────────────────────────────

const OptionButton = ({ label, text, selected, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={clsx(
      'w-full flex items-start gap-3 p-4 rounded-xl border-2 text-left transition-all',
      selected
        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
        : 'border-gray-200 dark:border-dark-600 hover:border-primary-300 dark:hover:border-primary-700 hover:bg-gray-50 dark:hover:bg-dark-700'
    )}
  >
    <span className={clsx(
      'w-7 h-7 rounded-full border-2 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5',
      selected
        ? 'border-primary-500 bg-primary-500 text-white'
        : 'border-gray-300 dark:border-dark-500 text-gray-500 dark:text-gray-400'
    )}>
      {label}
    </span>
    <span className={clsx(
      'text-sm leading-relaxed',
      selected ? 'text-primary-700 dark:text-primary-300 font-medium' : 'text-gray-700 dark:text-gray-300'
    )}>
      {text}
    </span>
  </button>
);

// ═══════════════════════════════════════════════════════════════════════════════
// Page
// ═══════════════════════════════════════════════════════════════════════════════

const AssessmentTake = () => {
  const { id }   = useParams();
  const navigate = useNavigate();

  const [assessment,   setAssessment]   = useState(null);
  const [answers,      setAnswers]      = useState([]);     // array of number|null
  const [current,      setCurrent]      = useState(0);
  const [submitting,   setSubmitting]   = useState(false);
  const [pageLoading,  setPageLoading]  = useState(true);
  const [startedAt]                     = useState(() => new Date().toISOString());

  const { execute: fetchAssessment } = useApi(assessmentAPI.getOne,  { showError: true });
  const { execute: submitAnswers }   = useApi(assessmentAPI.submit,  { showError: true });

  // ── Auto-submit when timer expires ────────────────────────────────────────
  const handleAutoSubmit = useCallback(() => {
    toast('Time is up! Submitting your answers…', { icon: '⏰' });
    handleSubmit(true);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const { display: timerDisplay, isLow, stop: stopTimer } = useTimer(
    assessment?.duration || 0,
    handleAutoSubmit
  );

  // ── Load assessment ───────────────────────────────────────────────────────
  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetchAssessment(id);
        const data = res?.data?.assessment;
        if (!data) throw new Error('Assessment not found');
        setAssessment(data);
        setAnswers(new Array(data.questions.length).fill(null));
      } catch {
        navigate('/assessment', { replace: true });
      } finally {
        setPageLoading(false);
      }
    };
    load();
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Submit ────────────────────────────────────────────────────────────────
  const handleSubmit = async (fromTimer = false) => {
    if (submitting) return;

    const unanswered = answers.filter((a) => a === null).length;
    if (!fromTimer && unanswered > 0) {
      const ok = window.confirm(
        `You have ${unanswered} unanswered question${unanswered > 1 ? 's' : ''}. Submit anyway?`
      );
      if (!ok) return;
    }

    setSubmitting(true);
    stopTimer();

    const startMs    = new Date(startedAt).getTime();
    const timeTaken  = Math.round((Date.now() - startMs) / 60000); // minutes

    try {
      const res = await submitAnswers(id, {
        answers:   answers.map((a) => (a === null ? -1 : a)),
        timeTaken,
        startedAt,
      });
      const resultId = res?.data?.result?._id;
      if (resultId) {
        toast.success('Assessment submitted!');
        navigate(`/assessment/result/${resultId}`);
      }
    } catch {
      setSubmitting(false);
      // error toast shown by useApi
    }
  };

  // ── Answer selection ──────────────────────────────────────────────────────
  const selectAnswer = (optionIndex) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[current] = optionIndex;
      return next;
    });
  };

  const goTo = (index) => {
    if (index >= 0 && index < (assessment?.questions?.length || 0)) {
      setCurrent(index);
    }
  };

  // ── Loading skeleton ──────────────────────────────────────────────────────
  if (pageLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Spinner size="lg" />
        <p className="text-gray-500 dark:text-gray-400 text-sm">Loading assessment…</p>
      </div>
    );
  }

  if (!assessment) return null;

  const questions    = assessment.questions || [];
  const totalQ       = questions.length;
  const q            = questions[current];
  const answered     = answers.filter((a) => a !== null).length;
  const progressPct  = Math.round((answered / totalQ) * 100);
  const LABELS       = ['A', 'B', 'C', 'D'];

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* ── Header bar ───────────────────────────────────────────────── */}
      <div className="card p-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-bold text-gray-900 dark:text-white truncate">{assessment.title}</h1>
            <p className="text-xs text-gray-400 mt-0.5">{answered} of {totalQ} answered</p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            {assessment.duration > 0 && (
              <div className={clsx(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-bold',
                isLow
                  ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
                  : 'bg-gray-100 dark:bg-dark-700 text-gray-700 dark:text-gray-300'
              )}>
                <MdTimer className={clsx('text-base', isLow && 'animate-pulse')} />
                {timerDisplay}
              </div>
            )}
            <Badge variant="primary">{current + 1} / {totalQ}</Badge>
          </div>
        </div>
        <div className="mt-3">
          <ProgressBar value={answered} max={totalQ} showPercent={false} size="sm" />
        </div>
      </div>

      {/* ── Question card ─────────────────────────────────────────────── */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
          className="card p-6"
        >
          {/* Question */}
          <div className="flex items-start gap-3 mb-6">
            <span className="w-8 h-8 rounded-xl bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 text-sm font-bold flex items-center justify-center shrink-0 mt-0.5">
              {current + 1}
            </span>
            <p className="text-gray-800 dark:text-white font-medium leading-relaxed text-base">
              {q.question}
            </p>
          </div>

          {/* Options */}
          <div className="space-y-3">
            {(q.options || []).map((opt, i) => (
              <OptionButton
                key={i}
                label={LABELS[i] || String(i + 1)}
                text={opt}
                selected={answers[current] === i}
                onClick={() => selectAnswer(i)}
              />
            ))}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* ── Navigation ────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => goTo(current - 1)}
          disabled={current === 0}
          className="btn-secondary flex items-center gap-2 disabled:opacity-40"
        >
          <MdArrowBack /> Previous
        </button>

        <div className="flex-1 flex items-center justify-center">
          {/* Question dot navigator */}
          <div className="flex flex-wrap gap-1.5 justify-center max-w-xs">
            {questions.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                className={clsx(
                  'w-6 h-6 rounded-full text-[10px] font-bold transition-all',
                  i === current
                    ? 'bg-primary-500 text-white scale-110'
                    : answers[i] !== null
                    ? 'bg-green-400 text-white'
                    : 'bg-gray-200 dark:bg-dark-600 text-gray-500 dark:text-gray-400 hover:bg-gray-300 dark:hover:bg-dark-500'
                )}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </div>

        {current < totalQ - 1 ? (
          <button
            type="button"
            onClick={() => goTo(current + 1)}
            className="btn-primary flex items-center gap-2"
          >
            Next <MdArrowForward />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => handleSubmit(false)}
            disabled={submitting}
            className="btn-primary flex items-center gap-2"
          >
            {submitting ? (
              <><Spinner size="xs" /> Submitting…</>
            ) : (
              <><MdSend /> Submit</>
            )}
          </button>
        )}
      </div>

      {/* ── Submit all (visible when on last question or all answered) ─ */}
      {answered === totalQ && current < totalQ - 1 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-4 bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800 flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-2 text-green-700 dark:text-green-400 text-sm">
            <MdCheckCircle className="text-lg" />
            All questions answered!
          </div>
          <button
            type="button"
            onClick={() => handleSubmit(false)}
            disabled={submitting}
            className="btn-primary btn-sm flex items-center gap-1.5"
          >
            {submitting ? <Spinner size="xs" /> : <MdSend className="text-base" />}
            Submit Assessment
          </button>
        </motion.div>
      )}

      {/* ── Unanswered warning ────────────────────────────────────────── */}
      {answered < totalQ && current === totalQ - 1 && (
        <div className="card p-4 bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-200 dark:border-yellow-800 flex items-center gap-2 text-yellow-700 dark:text-yellow-400 text-sm">
          <MdWarning className="text-lg shrink-0" />
          {totalQ - answered} question{totalQ - answered > 1 ? 's' : ''} still unanswered.
        </div>
      )}
    </div>
  );
};

export default AssessmentTake;
