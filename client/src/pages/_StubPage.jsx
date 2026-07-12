// Shared stub component — each page imports and uses this until fully built
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MdAutoAwesome, MdArrowBack } from 'react-icons/md';

const StubPage = ({ title, subtitle, emoji, backTo = '/dashboard' }) => (
  <motion.div
    className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4"
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
  >
    <div className="text-7xl mb-6">{emoji || '🚧'}</div>
    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center text-white text-3xl mx-auto mb-4">
      <MdAutoAwesome />
    </div>
    <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{title}</h1>
    <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-md">
      {subtitle || 'This feature is being built. Complete your profile and dashboard first, then come back!'}
    </p>
    <Link to={backTo} className="btn-primary">
      <MdArrowBack /> Back to Dashboard
    </Link>
  </motion.div>
);

export default StubPage;
