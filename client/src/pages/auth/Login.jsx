import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import {
  MdEmail, MdLock,
  MdVisibility, MdVisibilityOff,
} from 'react-icons/md';
import { useAuth } from '../../context/AuthContext';
import { rules } from '../../utils/validators';
import toast from 'react-hot-toast';

const Login = () => {
  const { login } = useAuth();
  const navigate   = useNavigate();
  const location   = useLocation();

  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  // Redirect to the page the user tried to access, or dashboard
  const from = location.state?.from?.pathname || null;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ mode: 'onChange' });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const user = await login(data);
      toast.success(`Welcome back, ${user.name}!`);
      if (from && from !== '/login') {
        navigate(from, { replace: true });
      } else {
        navigate(user.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
      }
    } catch (err) {
      toast.error(err.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="mb-7">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Welcome back</h2>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Sign in to continue your career journey
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">

        {/* Email */}
        <div>
          <label
            htmlFor="login-email"
            className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5"
          >
            Email address
          </label>
          <div className="relative">
            <MdEmail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xl pointer-events-none" />
            <input
              id="login-email"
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

        {/* Password */}
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label
              htmlFor="login-password"
              className="text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Password
            </label>
            <Link
              to="/forgot-password"
              className="text-xs text-primary-600 hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <MdLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xl pointer-events-none" />
            <input
              id="login-password"
              {...register('password', { required: 'Password is required' })}
              type={showPwd ? 'text' : 'password'}
              placeholder="••••••••"
              autoComplete="current-password"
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
          {errors.password && (
            <p className="text-xs text-red-500 mt-1" role="alert">
              {errors.password.message}
            </p>
          )}
        </div>

        {/* Remember me */}
        <div className="flex items-center gap-2">
          <input
            id="remember-me"
            {...register('rememberMe')}
            type="checkbox"
            className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500 cursor-pointer"
          />
          <label
            htmlFor="remember-me"
            className="text-sm text-gray-600 dark:text-gray-400 cursor-pointer select-none"
          >
            Remember me for 30 days
          </label>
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
              Signing in...
            </span>
          ) : (
            'Sign In'
          )}
        </button>
      </form>

      {/* Demo credentials */}
      <div className="mt-5 p-3.5 bg-primary-50 dark:bg-primary-900/20 rounded-xl border border-primary-100 dark:border-primary-800">
        <p className="text-xs font-semibold text-primary-700 dark:text-primary-300 mb-1.5">
          🔑 Demo Credentials
        </p>
        <p className="text-xs text-primary-600 dark:text-primary-400 mb-0.5">
          <strong>Student:</strong> student@careerguidance.com / Student@123
        </p>
        <p className="text-xs text-primary-600 dark:text-primary-400">
          <strong>Admin:</strong> admin@careerguidance.com / Admin@123
        </p>
      </div>

      {/* Sign up link */}
      <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-6">
        Don't have an account?{' '}
        <Link
          to="/signup"
          className="text-primary-600 font-semibold hover:underline"
        >
          Create one free
        </Link>
      </p>
    </motion.div>
  );
};

export default Login;
