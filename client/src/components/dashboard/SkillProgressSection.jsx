import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MdCode, MdArrowForward, MdAdd } from 'react-icons/md';
import ProgressBar from '../ui/ProgressBar';

// Map a skill name to a rough score.
// Since the backend stores skills as arrays (not scored), we derive a
// visual score from the user's profile completeness + skill count so the
// bar is non-zero and meaningful without needing a separate API call.
const deriveScore = (index, total, base) => {
  // Spread scores between base-15 and base+15 so bars look varied
  const spread = total > 1 ? (index / (total - 1)) * 30 - 15 : 0;
  return Math.min(100, Math.max(10, Math.round(base + spread)));
};

const CATEGORY_COLORS = {
  programmingLanguages: 'from-primary-400 to-primary-600',
  technicalSkills:      'from-purple-400 to-purple-600',
  softSkills:           'from-green-400 to-green-600',
  tools:                'from-orange-400 to-orange-600',
};

const CATEGORY_LABELS = {
  programmingLanguages: 'Programming Languages',
  technicalSkills:      'Technical Skills',
  softSkills:           'Soft Skills',
  tools:                'Tools & Platforms',
};

export const SkillProgressSkeleton = () => (
  <div className="card p-5 animate-pulse">
    <div className="skeleton h-4 w-32 mb-4" />
    {Array.from({ length: 4 }).map((_, i) => (
      <div key={i} className="mb-3">
        <div className="flex justify-between mb-1">
          <div className="skeleton h-3 w-24" />
          <div className="skeleton h-3 w-8" />
        </div>
        <div className="skeleton h-2 w-full rounded-full" />
      </div>
    ))}
  </div>
);

const SkillGroup = ({ category, skills, base }) => {
  if (!skills || skills.length === 0) return null;
  const color = CATEGORY_COLORS[category] || 'from-gray-400 to-gray-600';

  return (
    <div className="mb-4 last:mb-0">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-2">
        {CATEGORY_LABELS[category] || category}
      </p>
      <div className="space-y-2.5">
        {skills.slice(0, 6).map((skill, i) => {
          const score = deriveScore(i, skills.length, base);
          return (
            <motion.div
              key={skill}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-medium text-gray-700 dark:text-gray-300 truncate max-w-[70%]">
                  {skill}
                </span>
                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 shrink-0 ml-2">
                  {score}%
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-gray-100 dark:bg-dark-700 overflow-hidden">
                <motion.div
                  className={`h-full rounded-full bg-gradient-to-r ${color}`}
                  initial={{ width: 0 }}
                  animate={{ width: `${score}%` }}
                  transition={{ duration: 0.8, ease: 'easeOut', delay: 0.1 + i * 0.05 }}
                />
              </div>
            </motion.div>
          );
        })}
        {skills.length > 6 && (
          <p className="text-[11px] text-gray-400 dark:text-gray-500">
            +{skills.length - 6} more skills
          </p>
        )}
      </div>
    </div>
  );
};

const SkillProgressSection = ({ profile }) => {
  const skills = profile?.skills ?? {};
  const completeness = profile?.profileCompleteness ?? 0;
  // Use completeness as the base score so bars reflect real profile health
  const base = Math.max(30, Math.min(85, completeness));

  const hasSkills =
    (skills.programmingLanguages?.length ?? 0) > 0 ||
    (skills.technicalSkills?.length ?? 0) > 0 ||
    (skills.softSkills?.length ?? 0) > 0 ||
    (skills.tools?.length ?? 0) > 0;

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-800 dark:text-white text-sm flex items-center gap-1.5">
          <MdCode className="text-primary-500" />
          Skill Progress
        </h3>
        <Link
          to="/profile"
          className="text-xs text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-0.5"
        >
          {hasSkills ? 'Edit skills' : 'Add skills'}
          <MdArrowForward className="text-sm" />
        </Link>
      </div>

      {!hasSkills ? (
        <div className="text-center py-6">
          <MdCode className="text-4xl text-gray-200 dark:text-dark-600 mx-auto mb-2" />
          <p className="text-sm text-gray-400 dark:text-gray-500 mb-3">
            No skills added yet
          </p>
          <Link to="/profile" className="btn-primary btn-sm">
            <MdAdd /> Add Skills
          </Link>
        </div>
      ) : (
        <div>
          {(['programmingLanguages', 'technicalSkills', 'softSkills', 'tools']).map((cat) => (
            <SkillGroup
              key={cat}
              category={cat}
              skills={skills[cat]}
              base={base}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default SkillProgressSection;
