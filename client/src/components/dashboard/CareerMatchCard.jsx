import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MdAutoAwesome, MdArrowForward, MdTrendingUp, MdSchool } from 'react-icons/md';
import { truncate, timeAgo, getScoreBg } from '../../utils/helpers';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

// Circular gauge using recharts Pie
const ScoreGauge = ({ score }) => {
  const clamped = Math.min(Math.max(score, 0), 100);
  const data = [
    { value: clamped },
    { value: 100 - clamped },
  ];

  const color =
    clamped >= 80 ? '#10b981'
    : clamped >= 60 ? '#f59e0b'
    : clamped >= 40 ? '#f97316'
    : '#ef4444';

  return (
    <div className="relative w-28 h-28 shrink-0">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            startAngle={220}
            endAngle={-40}
            innerRadius={38}
            outerRadius={52}
            dataKey="value"
            strokeWidth={0}
          >
            <Cell fill={color} />
            <Cell fill="#e5e7eb" className="dark:fill-dark-700" />
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold text-gray-900 dark:text-white leading-none">
          {clamped}
        </span>
        <span className="text-[9px] text-gray-400 font-medium uppercase tracking-wide">
          Match
        </span>
      </div>
    </div>
  );
};

// Skeleton
export const CareerMatchSkeleton = () => (
  <div className="card p-5 animate-pulse">
    <div className="flex items-center justify-between mb-3">
      <div className="skeleton h-4 w-32" />
      <div className="skeleton h-3 w-12" />
    </div>
    <div className="flex items-center gap-4">
      <div className="skeleton w-28 h-28 rounded-full" />
      <div className="flex-1 space-y-2">
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-3 w-3/4" />
        <div className="flex gap-1 mt-2">
          <div className="skeleton h-5 w-16 rounded-full" />
          <div className="skeleton h-5 w-20 rounded-full" />
        </div>
      </div>
    </div>
  </div>
);

const CareerMatchCard = ({ report }) => {
  if (!report) {
    return (
      <div className="card p-5 text-center flex flex-col items-center">
        <div className="w-14 h-14 bg-primary-100 dark:bg-primary-900/30 rounded-2xl flex items-center justify-center mb-3">
          <MdAutoAwesome className="text-3xl text-primary-600 dark:text-primary-400" />
        </div>
        <p className="font-semibold text-gray-700 dark:text-gray-200 mb-1 text-sm">
          No Career Report Yet
        </p>
        <p className="text-xs text-gray-400 dark:text-gray-500 mb-4 max-w-[200px]">
          Get AI-powered career recommendations based on your profile.
        </p>
        <Link to="/career-guidance" className="btn-primary btn-sm w-full justify-center">
          <MdAutoAwesome /> Get AI Guidance
        </Link>
      </div>
    );
  }

  const ai = report.aiResponse ?? {};
  const score = ai.careerMatchScore ?? 0;
  const scoreBg = getScoreBg(score);

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-800 dark:text-white text-sm flex items-center gap-1.5">
          <MdAutoAwesome className="text-primary-500" />
          Career Match
        </h3>
        <Link
          to="/career-guidance"
          className="text-xs text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-0.5"
        >
          View full report <MdArrowForward className="text-sm" />
        </Link>
      </div>

      <div className="flex items-center gap-4">
        <ScoreGauge score={score} />

        <div className="flex-1 min-w-0">
          <p className="font-semibold text-gray-800 dark:text-white text-sm leading-tight mb-1">
            {truncate(ai.bestCareerPath || 'Career Path', 35)}
          </p>
          <p className="text-xs text-gray-400 mb-3">{timeAgo(report.createdAt)}</p>

          {/* Score badge */}
          <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${scoreBg}`}>
            <MdTrendingUp /> {score}% match
          </span>
        </div>
      </div>

      {/* Missing skills */}
      {(ai.missingSkills?.length > 0) && (
        <div className="mt-4 pt-4 border-t border-gray-100 dark:border-dark-700">
          <p className="text-[11px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wide mb-2">
            Skills to develop
          </p>
          <div className="flex flex-wrap gap-1">
            {ai.missingSkills.slice(0, 5).map((s) => (
              <span key={s} className="tag text-[11px]">{s}</span>
            ))}
            {ai.missingSkills.length > 5 && (
              <span className="tag text-[11px] text-primary-500">
                +{ai.missingSkills.length - 5} more
              </span>
            )}
          </div>
        </div>
      )}

      {/* Top companies */}
      {(ai.topCompanies?.length > 0) && (
        <div className="mt-3">
          <p className="text-[11px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wide mb-2 flex items-center gap-1">
            <MdSchool className="text-sm" /> Dream companies
          </p>
          <div className="flex flex-wrap gap-1">
            {ai.topCompanies.slice(0, 4).map((c) => (
              <span key={c} className="badge badge-primary text-[11px]">{c}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CareerMatchCard;
