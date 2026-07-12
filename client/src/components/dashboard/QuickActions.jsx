import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MdAutoAwesome, MdQuiz, MdDescription, MdMap,
  MdWork, MdBarChart, MdChat, MdWorkspacePremium,
} from 'react-icons/md';

const ACTIONS = [
  { to: '/career-guidance', Icon: MdAutoAwesome,     label: 'AI Guidance',     bg: 'bg-primary-100 dark:bg-primary-900/30', text: 'text-primary-600 dark:text-primary-400' },
  { to: '/assessment',      Icon: MdQuiz,            label: 'Assessment',      bg: 'bg-blue-100 dark:bg-blue-900/30',     text: 'text-blue-600 dark:text-blue-400' },
  { to: '/resume-analyzer', Icon: MdDescription,     label: 'Resume',          bg: 'bg-green-100 dark:bg-green-900/30',   text: 'text-green-600 dark:text-green-400' },
  { to: '/roadmap',         Icon: MdMap,             label: 'Roadmap',         bg: 'bg-yellow-100 dark:bg-yellow-900/30', text: 'text-yellow-600 dark:text-yellow-400' },
  { to: '/jobs',            Icon: MdWork,            label: 'Jobs',            bg: 'bg-orange-100 dark:bg-orange-900/30', text: 'text-orange-600 dark:text-orange-400' },
  { to: '/skill-gap',       Icon: MdBarChart,        label: 'Skill Gap',       bg: 'bg-purple-100 dark:bg-purple-900/30', text: 'text-purple-600 dark:text-purple-400' },
  { to: '/chatbot',         Icon: MdChat,            label: 'AI Chat',         bg: 'bg-pink-100 dark:bg-pink-900/30',     text: 'text-pink-600 dark:text-pink-400' },
  { to: '/certifications',  Icon: MdWorkspacePremium,label: 'Certificates',    bg: 'bg-teal-100 dark:bg-teal-900/30',     text: 'text-teal-600 dark:text-teal-400' },
];

const QuickActions = () => (
  <div>
    <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 uppercase tracking-wide">
      Quick Actions
    </h2>
    <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 sm:gap-3">
      {ACTIONS.map(({ to, Icon, label, bg, text }, i) => (
        <motion.div
          key={to}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: i * 0.04, duration: 0.25 }}
        >
          <Link
            to={to}
            className="flex flex-col items-center gap-1.5 p-3 rounded-2xl
                       bg-white dark:bg-dark-800 border border-gray-100 dark:border-dark-700
                       hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group text-center"
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl ${bg} ${text}`}>
              <Icon />
            </div>
            <span className="text-[10px] sm:text-xs font-semibold text-gray-600 dark:text-gray-400 group-hover:text-primary-600 dark:group-hover:text-primary-400 leading-tight">
              {label}
            </span>
          </Link>
        </motion.div>
      ))}
    </div>
  </div>
);

export default QuickActions;
