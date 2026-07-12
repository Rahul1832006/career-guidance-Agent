import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MdBookmark, MdBookmarkBorder, MdArrowForward,
  MdTrendingUp, MdAutoAwesome,
} from 'react-icons/md';
import { userAPI } from '../../services/api';
import { getScoreBg } from '../../utils/helpers';
import toast from 'react-hot-toast';

// Curated list of common career paths with metadata — shown when no AI report exists
const FALLBACK_CAREERS = [
  { name: 'Software Engineer',       match: 88, demand: 'Very High', salary: '₹6–30 LPA' },
  { name: 'Data Scientist',          match: 82, demand: 'High',      salary: '₹8–35 LPA' },
  { name: 'Full Stack Developer',    match: 85, demand: 'Very High', salary: '₹5–25 LPA' },
  { name: 'DevOps Engineer',         match: 75, demand: 'High',      salary: '₹7–28 LPA' },
  { name: 'Product Manager',         match: 70, demand: 'High',      salary: '₹10–40 LPA' },
  { name: 'UI/UX Designer',          match: 68, demand: 'Medium',    salary: '₹4–20 LPA' },
];

const DEMAND_BADGE = {
  'Very High': 'badge-success',
  'High':      'badge-primary',
  'Medium':    'badge-warning',
  'Low':       'badge-danger',
};

export const RecommendedCareersSkeleton = () => (
  <div className="card p-5 animate-pulse">
    <div className="skeleton h-4 w-40 mb-4" />
    {Array.from({ length: 4 }).map((_, i) => (
      <div key={i} className="flex items-center justify-between py-2.5 border-b border-gray-100 dark:border-dark-700 last:border-0">
        <div className="skeleton h-3 w-36" />
        <div className="flex items-center gap-2">
          <div className="skeleton h-5 w-14 rounded-full" />
          <div className="skeleton w-5 h-5 rounded" />
        </div>
      </div>
    ))}
  </div>
);

const CareerRow = ({ career, savedCareers, onToggleSave }) => {
  const isSaved  = savedCareers.includes(career.name);
  const scoreBg  = getScoreBg(career.match);
  const demandCls = DEMAND_BADGE[career.demand] ?? 'badge-info';

  return (
    <motion.div
      className="flex items-center justify-between py-2.5 border-b border-gray-100 dark:border-dark-700 last:border-0 group"
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
    >
      <div className="min-w-0 flex-1 mr-3">
        <p className="text-sm font-medium text-gray-800 dark:text-gray-100 truncate">
          {career.name}
        </p>
        {career.salary && (
          <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-0.5">{career.salary}</p>
        )}
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <span className={`inline-flex items-center gap-0.5 text-[11px] font-semibold px-2 py-0.5 rounded-full ${scoreBg}`}>
          <MdTrendingUp className="text-xs" /> {career.match}%
        </span>
        {career.demand && (
          <span className={`badge ${demandCls} text-[10px] hidden sm:inline-flex`}>
            {career.demand}
          </span>
        )}
        <button
          onClick={() => onToggleSave(career.name)}
          className="text-gray-300 hover:text-primary-500 dark:hover:text-primary-400 transition-colors"
          title={isSaved ? 'Remove from saved' : 'Save career'}
        >
          {isSaved
            ? <MdBookmark className="text-lg text-primary-500" />
            : <MdBookmarkBorder className="text-lg" />}
        </button>
      </div>
    </motion.div>
  );
};

const RecommendedCareersSection = ({ report, savedCareers: initialSaved = [] }) => {
  const [saved, setSaved] = useState(initialSaved);
  const [toggling, setToggling] = useState(null);

  const handleToggleSave = async (careerName) => {
    if (toggling) return;
    setToggling(careerName);
    try {
      const res = await userAPI.saveCareer({ career: careerName });
      setSaved(res.data.data.savedCareers ?? []);
    } catch {
      toast.error('Could not update saved careers');
    } finally {
      setToggling(null);
    }
  };

  // Build career list from AI report if available, otherwise show fallback
  let careers = [];
  if (report?.aiResponse) {
    const ai = report.aiResponse;
    const primary = ai.bestCareerPath ?? '';
    const alts    = ai.alternativeCareers ?? [];

    if (primary) {
      careers.push({ name: primary, match: ai.careerMatchScore ?? 85, demand: 'High', salary: ai.salaryRange ?? '' });
    }
    alts.slice(0, 5).forEach((alt, i) => {
      careers.push({ name: alt, match: Math.max(50, (ai.careerMatchScore ?? 75) - (i + 1) * 5), demand: i < 2 ? 'High' : 'Medium', salary: '' });
    });
  }

  if (careers.length === 0) {
    careers = FALLBACK_CAREERS;
  }

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-800 dark:text-white text-sm flex items-center gap-1.5">
          <MdAutoAwesome className="text-primary-500" />
          Recommended Careers
        </h3>
        <Link
          to="/career-guidance"
          className="text-xs text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-0.5"
        >
          {report ? 'Full report' : 'Get AI report'}
          <MdArrowForward className="text-sm" />
        </Link>
      </div>

      {!report && (
        <div className="flex items-start gap-2 p-2.5 bg-primary-50 dark:bg-primary-900/20 rounded-lg mb-3 border border-primary-100 dark:border-primary-900/30">
          <MdAutoAwesome className="text-primary-500 text-base mt-0.5 shrink-0" />
          <p className="text-[11px] text-primary-700 dark:text-primary-300 leading-relaxed">
            These are popular careers. Get your AI report for personalized matches.
          </p>
        </div>
      )}

      <div>
        {careers.map((career, i) => (
          <CareerRow
            key={career.name}
            career={career}
            savedCareers={saved}
            onToggleSave={handleToggleSave}
          />
        ))}
      </div>
    </div>
  );
};

export default RecommendedCareersSection;
