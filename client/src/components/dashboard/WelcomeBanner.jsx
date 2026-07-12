import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MdArrowForward, MdVerified } from 'react-icons/md';
import { avatarUrl } from '../../utils/helpers';

const WelcomeBanner = ({ user, profile, stats }) => {
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const completeness = stats?.profileCompleteness ?? 0;

  return (
    <motion.div
      className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary-600 via-primary-700 to-secondary-700 p-5 sm:p-6 text-white"
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Background blobs */}
      <div className="absolute -top-10 -right-10 w-52 h-52 bg-white/10 rounded-full pointer-events-none" />
      <div className="absolute -bottom-12 right-8 w-36 h-36 bg-white/5 rounded-full pointer-events-none" />

      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Left: avatar + greeting */}
        <div className="flex items-center gap-4">
          <div className="relative shrink-0">
            <img
              src={avatarUrl(user?.avatar, user?.name)}
              alt={user?.name}
              className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl border-2 border-white/30 object-cover"
            />
            {user?.isEmailVerified && (
              <MdVerified className="absolute -bottom-1 -right-1 text-blue-300 text-lg bg-primary-700 rounded-full" />
            )}
          </div>
          <div>
            <p className="text-white/75 text-sm">{greeting} 👋</p>
            <h1 className="text-xl sm:text-2xl font-bold leading-tight">{user?.name}</h1>
            <p className="text-white/65 text-xs sm:text-sm mt-0.5 capitalize">
              {profile?.education?.degree
                ? `${profile.education.degree} · ${profile.education.department || 'Student'}`
                : 'Student'}
            </p>
          </div>
        </div>

        {/* Right: score pills */}
        <div className="flex items-center gap-4 bg-white/15 rounded-2xl px-4 sm:px-5 py-3 backdrop-blur-sm self-start sm:self-auto shrink-0">
          <div className="text-center">
            <p className="text-2xl sm:text-3xl font-bold leading-none">
              {stats?.careerScore ?? 0}
            </p>
            <p className="text-white/65 text-[11px] font-medium mt-0.5">Career Score</p>
          </div>
          <div className="w-px h-9 bg-white/30" />
          <div className="text-center">
            <p className="text-2xl sm:text-3xl font-bold leading-none">{completeness}%</p>
            <p className="text-white/65 text-[11px] font-medium mt-0.5">Profile</p>
          </div>
          {stats?.completedAssessments > 0 && (
            <>
              <div className="w-px h-9 bg-white/30" />
              <div className="text-center">
                <p className="text-2xl sm:text-3xl font-bold leading-none">
                  {stats.completedAssessments}
                </p>
                <p className="text-white/65 text-[11px] font-medium mt-0.5">Tests</p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Profile completeness bar */}
      <div className="relative z-10 mt-4">
        <div className="flex justify-between text-xs text-white/65 mb-1.5">
          <span>Profile Completeness</span>
          <span>{completeness}%</span>
        </div>
        <div className="h-1.5 bg-white/20 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-white rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${completeness}%` }}
            transition={{ duration: 1.2, delay: 0.4, ease: 'easeOut' }}
          />
        </div>
        {completeness < 80 && (
          <Link
            to="/profile"
            className="text-xs text-white/75 hover:text-white mt-1.5 inline-flex items-center gap-1 transition-colors"
          >
            Complete your profile to unlock better recommendations
            <MdArrowForward className="text-sm" />
          </Link>
        )}
      </div>
    </motion.div>
  );
};

export default WelcomeBanner;
