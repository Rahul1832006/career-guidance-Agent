import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import {
  MdLock, MdVisibility, MdVisibilityOff, MdCheckCircle, MdArrowBack,
} from 'react-icons/md';
import { authAPI } from '../../services/api';
import { rules, passwordStrength } from '../../utils/validators';
import toast from 'react-hot-toast';

const ResetPassword = () => {
  const { token }  = useParams();
  const navigate   = useNavigate();

  const [showPwd,     setShowPwd]     = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading,     setLoading]     = useState(false);
  const [done,        setDone]        = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({ mode: 'onChange' });

  const pwdValue = watch('password', '');
  const strength = passwordStrength(pwdValue);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await authAPI.resetPassword(token, {
        password:        data.password,
        confirmPassword: data.confirmPassword,
      });
      setDone(true);
      setTimeout(() => navigate('/login'), 3500);
    } catch (err) {
      toast.error(err.message || 'Reset failed. The link may have expired.');
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <motion.div
        className="text-center"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
      >
        <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-5">
          <MdCheckCircle className="text-4xl text-green-600 dark:text-green-400" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Password Reset!
        </h2>
        <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
          Your password has been changed successfully.
          Redirecting to login in a moment...
        </p>

        {/* Progress bar */}
        <div className="w-full bg-gray-100 dark:bg-dark-700 rounded-full h-1.5 mb-6">
          <motion.div
            className="bg-green-500 h-1.5 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: '100%' }}
            transition={{ duration: 3.5 }}
          />
        </div>

        <Link to="/login" className="btn-primary w-full justify-center">
          Go to Login
        </Link>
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
          Set new password
        </h2>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Choose a strong password for your account
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">

        {/* New Password */}
        <div>
          <label
            htmlFor="new-password"
            className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5"
          >
            New Password <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <MdLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xl pointer-events-none" />
            <input
              id="new-password"
              {...register('password', rules.password)}
              type={showPwd ? 'text' : 'password'}
              placeholder="Min 8 chars, uppercase, number"
              autoComplete="new-password"
              className={`input pl-10 pr-11 ${errors.password ? 'input-error' : ''}`}
            />
            <button
              type="button"
              onClick={() => setShowPwd((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
              tabIndex={-1}
              aria-label={showPwd ? 'Hide password' : 'Show password'}
            >
              {showPwd
                ? <MdVisibilityOff className="text-xl" />
                : <MdVisibility className="text-xl" />}
            </button>
          </div>

          {/* Strength indicator */}
          {pwdValue.length > 0 && (
            <div className="mt-2">
              <div className="flex gap-1 mb-1">
                {[1, 2, 3, 4, 5].map((step) => (
                  <div
                    key={step}
                    className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                      step <= Math.ceil((strength.score / 6) * 5)
                        ? strength.color
                        : 'bg-gray-200 dark:bg-dark-600'
                    }`}
                  />
                ))}
              </div>
              <p className="text-xs text-gray-400">{strength.label}</p>
            </div>
          )}

          {errors.password && (
            <p className="text-xs text-red-500 mt-1" role="alert">
              {errors.password.message}
            </p>
          )}
        </div>

        {/* Confirm Password */}
        <div>
          <label
            htmlFor="confirm-password"
            className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5"
          >
            Confirm Password <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <MdLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xl pointer-events-none" />
            <input
              id="confirm-password"
              {...register('confirmPassword', {
                required: 'Please confirm your password',
                validate: (value) =>
                  value === watch('password') || 'Passwords do not match',
              })}
              type={showConfirm ? 'text' : 'password'}
              placeholder="Re-enter your password"
              autoComplete="new-password"
              className={`input pl-10 pr-11 ${errors.confirmPassword ? 'input-error' : ''}`}
            />
            <button
              type="button"
              onClick={() => setShowConfirm((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
              tabIndex={-1}
              aria-label={showConfirm ? 'Hide password' : 'Show password'}
            >
              {showConfirm
                ? <MdVisibilityOff className="text-xl" />
                : <MdVisibility className="text-xl" />}
            </button>
          </div>
          {errors.confirmPassword && (
            <p className="text-xs text-red-500 mt-1" role="alert">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full py-3 text-base"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Resetting...
            </span>
          ) : (
            'Reset Password'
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

export default ResetPassword;
