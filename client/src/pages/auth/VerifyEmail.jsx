import { useEffect, useState, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MdCheckCircle, MdError, MdAutoAwesome, MdArrowForward,
} from 'react-icons/md';
import { authAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Spinner } from '../../components/ui/LoadingSpinner';

const VerifyEmail = () => {
  const { token }  = useParams();
  const navigate   = useNavigate();
  const { fetchMe } = useAuth();

  const [status,  setStatus]  = useState('verifying'); // 'verifying' | 'success' | 'error'
  const [message, setMessage] = useState('');
  const hasRun = useRef(false); // prevent React StrictMode double-run

  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;

    const verify = async () => {
      try {
        const res = await authAPI.verifyEmail(token);
        const responseData = res.data;

        // Server returns a token when verification succeeds
        if (responseData.token) {
          localStorage.setItem('token', responseData.token);
          if (responseData.data?.user) {
            localStorage.setItem('user', JSON.stringify(responseData.data.user));
          }
          // Re-fetch user so AuthContext is updated
          await fetchMe().catch(() => {});
        }

        setStatus('success');
        setTimeout(() => navigate('/dashboard', { replace: true }), 3000);
      } catch (err) {
        setStatus('error');
        setMessage(
          err.message ||
          'Verification failed. The link may have expired or already been used.'
        );
      }
    };

    verify();
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-secondary-50 dark:from-dark-950 dark:to-dark-900 p-4">
      <motion.div
        className="card max-w-md w-full p-10 text-center shadow-card-lg"
        initial={{ opacity: 0, scale: 0.92, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4, type: 'spring', damping: 25 }}
      >
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-10 h-10 rounded-xl bg-primary-600 flex items-center justify-center">
            <MdAutoAwesome className="text-xl text-white" />
          </div>
          <span className="text-lg font-bold text-gray-900 dark:text-white">
            Career Guidance Agent
          </span>
        </div>

        {/* Verifying */}
        {status === 'verifying' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <Spinner size="lg" className="mx-auto mb-5" />
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              Verifying your email
            </h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              Please wait a moment...
            </p>
          </motion.div>
        )}

        {/* Success */}
        {status === 'success' && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
          >
            <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-5">
              <MdCheckCircle className="text-5xl text-green-600 dark:text-green-400" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Email Verified!
            </h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
              Your account is ready. Redirecting to your dashboard...
            </p>

            {/* Progress bar */}
            <div className="w-full bg-gray-100 dark:bg-dark-700 rounded-full h-1.5 mb-6">
              <motion.div
                className="bg-green-500 h-1.5 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: '100%' }}
                transition={{ duration: 3 }}
              />
            </div>

            <Link
              to="/dashboard"
              className="btn-primary w-full justify-center"
            >
              Go to Dashboard <MdArrowForward />
            </Link>
          </motion.div>
        )}

        {/* Error */}
        {status === 'error' && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
          >
            <div className="w-20 h-20 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-5">
              <MdError className="text-5xl text-red-500 dark:text-red-400" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Verification Failed
            </h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
              {message}
            </p>
            <div className="flex flex-col gap-3">
              <Link
                to="/login"
                className="btn-primary w-full justify-center"
              >
                Go to Login
              </Link>
              <Link
                to="/signup"
                className="btn-secondary w-full justify-center"
              >
                Create New Account
              </Link>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};

export default VerifyEmail;
