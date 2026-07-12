import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import {
  MdEmail, MdArrowBack, MdMarkEmailRead, MdSend,
} from 'react-icons/md';
import { authAPI } from '../../services/api';
import { rules } from '../../utils/validators';
import toast from 'react-hot-toast';

const ForgotPassword = () => {
  const [loading,    setLoading]    = useState(false);
  const [sent,       setSent]       = useState(false);
  const [sentEmail,  setSentEmail]  = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ mode: 'onChange' });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await authAPI.forgotPassword(data);
      setSentEmail(data.email);
      setSent(true);
    } catch (err) {
      // Always show the success state even on error to prevent email enumeration
      setSentEmail(data.email);
      setSent(true);
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <motion.div
        className="text-center"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
      >
        {/* Icon */}
        <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-5">
          <MdMarkEmailRead className="text-4xl text-green-600 dark:text-green-400" />
        </div>

        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Check your email
        </h2>
        <p className="text-gray-500 dark:text-gray-400 text-sm mb-1">
          We sent a password reset link to
        </p>
        <p className="font-semibold text-primary-600 dark:text-primary-400 mb-6 text-sm break-all">
          {sentEmail}
        </p>

        <div className="bg-gray-50 dark:bg-dark-800 rounded-xl p-4 mb-6 text-left border border-gray-100 dark:border-dark-700">
          <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
            <strong className="text-gray-700 dark:text-gray-300">Didn't receive it?</strong>
            <br />
            Check your spam folder. The link expires in <strong>10 minutes</strong>.
          </p>
        </div>

        <div className="space-y-3">
          <button
            onClick={() => setSent(false)}
            className="btn-secondary w-full justify-center"
          >
            <MdSend /> Try a different email
          </button>
          <Link to="/login" className="btn-ghost w-full justify-center text-sm">
            <MdArrowBack /> Back to Login
          </Link>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="mb-7">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
          Forgot password?
        </h2>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Enter your email and we'll send you a reset link
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <div>
          <label
            htmlFor="forgot-email"
            className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5"
          >
            Email Address
          </label>
          <div className="relative">
            <MdEmail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xl pointer-events-none" />
            <input
              id="forgot-email"
              {...register('email', rules.email)}
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              className={`input pl-10 ${errors.email ? 'input-error' : ''}`}
            />
          </div>
          {errors.email && (
            <p className="text-xs text-red-500 mt-1" role="alert">
              {errors.email.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full py-3 text-base"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Sending...
            </span>
          ) : (
            <span className="flex items-center justify-center gap-2">
              <MdSend /> Send Reset Link
            </span>
          )}
        </button>
      </form>

      <p className="text-center mt-6">
        <Link
          to="/login"
          className="text-sm text-primary-600 hover:underline inline-flex items-center gap-1"
        >
          <MdArrowBack /> Back to Login
        </Link>
      </p>
    </motion.div>
  );
};

export default ForgotPassword;
