import { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MdMenu, MdSearch, MdNotifications, MdDarkMode, MdLightMode,
  MdPerson, MdSettings, MdLogout, MdDashboard, MdCheckCircle,
} from 'react-icons/md';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useNotifications } from '../context/NotificationContext';
import useClickOutside from '../hooks/useClickOutside';
import { avatarUrl, timeAgo, truncate } from '../utils/helpers';

const Navbar = ({ onMenuToggle }) => {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { notifications, unreadCount, markRead, markAllRead, fetchNotifications } = useNotifications();
  const navigate = useNavigate();

  const [notifOpen,   setNotifOpen]   = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen,  setSearchOpen]  = useState(false);

  const notifRef   = useClickOutside(() => setNotifOpen(false));
  const profileRef = useClickOutside(() => setProfileOpen(false));
  const searchRef  = useClickOutside(() => setSearchOpen(false));

  const handleNotifToggle = () => {
    setNotifOpen((o) => !o);
    setProfileOpen(false);
    if (!notifOpen) fetchNotifications();
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/jobs?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery('');
    }
  };

  const notifTypeColor = (type) => {
    const map = {
      achievement: 'text-green-500',
      assessment:  'text-blue-500',
      system:      'text-purple-500',
      reminder:    'text-yellow-500',
      learning:    'text-indigo-500',
    };
    return map[type] || 'text-gray-500';
  };

  return (
    <header className="sticky top-0 z-10 bg-white/80 dark:bg-dark-900/80 backdrop-blur-md
                       border-b border-gray-100 dark:border-dark-700 px-4 h-14 flex items-center gap-3">
      {/* Mobile menu button */}
      <button onClick={onMenuToggle} className="btn-icon btn-ghost lg:hidden text-xl">
        <MdMenu />
      </button>

      {/* Search */}
      <div ref={searchRef} className="relative flex-1 max-w-md hidden sm:block">
        <form onSubmit={handleSearchSubmit}>
          <div className="relative">
            <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg" />
            <input
              type="text"
              placeholder="Search jobs, skills, companies..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setSearchOpen(true)}
              className="input pl-9 py-1.5 text-sm h-9 bg-gray-50 dark:bg-dark-800 border-gray-200 dark:border-dark-600"
            />
          </div>
        </form>
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Actions */}
      <div className="flex items-center gap-1">
        {/* Mobile search */}
        <button
          className="btn-icon btn-ghost text-xl sm:hidden"
          onClick={() => navigate('/jobs')}
        >
          <MdSearch />
        </button>

        {/* Theme toggle */}
        <button onClick={toggleTheme} className="btn-icon btn-ghost text-xl" title="Toggle theme">
          {isDark ? <MdLightMode className="text-yellow-400" /> : <MdDarkMode />}
        </button>

        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button onClick={handleNotifToggle} className="btn-icon btn-ghost text-xl relative">
            <MdNotifications />
            {unreadCount > 0 && (
              <span className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-0.5">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>

          <AnimatePresence>
            {notifOpen && (
              <motion.div
                className="absolute right-0 top-full mt-2 w-80 card shadow-card-lg z-50 overflow-hidden"
                initial={{ opacity: 0, y: -8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.95 }}
                transition={{ duration: 0.15 }}
              >
                <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-dark-700">
                  <h3 className="font-semibold text-gray-900 dark:text-white text-sm">Notifications</h3>
                  {unreadCount > 0 && (
                    <button onClick={markAllRead} className="text-xs text-primary-600 hover:underline">
                      Mark all read
                    </button>
                  )}
                </div>

                <div className="max-h-80 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="py-8 text-center text-gray-400 text-sm">No notifications</div>
                  ) : (
                    notifications.slice(0, 8).map((n) => (
                      <div
                        key={n._id}
                        onClick={() => markRead(n._id)}
                        className={`px-4 py-3 border-b border-gray-50 dark:border-dark-700 cursor-pointer
                          hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors
                          ${!n.isRead ? 'bg-primary-50/50 dark:bg-primary-900/10' : ''}`}
                      >
                        <div className="flex items-start gap-2">
                          <MdCheckCircle className={`text-lg mt-0.5 shrink-0 ${notifTypeColor(n.type)}`} />
                          <div className="min-w-0">
                            <p className={`text-sm font-medium ${!n.isRead ? 'text-gray-900 dark:text-white' : 'text-gray-600 dark:text-gray-300'}`}>
                              {truncate(n.title, 40)}
                            </p>
                            <p className="text-xs text-gray-400 mt-0.5">{truncate(n.message, 60)}</p>
                            <p className="text-[11px] text-gray-300 dark:text-gray-500 mt-0.5">{timeAgo(n.createdAt)}</p>
                          </div>
                          {!n.isRead && <span className="w-2 h-2 bg-primary-500 rounded-full shrink-0 mt-1.5" />}
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <Link
                  to="/settings"
                  onClick={() => setNotifOpen(false)}
                  className="block text-center text-xs text-primary-600 py-2 hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors border-t border-gray-100 dark:border-dark-700"
                >
                  View all notifications
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Profile dropdown */}
        <div ref={profileRef} className="relative">
          <button
            onClick={() => { setProfileOpen((o) => !o); setNotifOpen(false); }}
            className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-xl hover:bg-gray-100 dark:hover:bg-dark-700 transition-colors"
          >
            <img
              src={avatarUrl(user?.avatar, user?.name)}
              alt={user?.name}
              className="w-8 h-8 rounded-full object-cover border-2 border-primary-200 dark:border-primary-800"
            />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-200 hidden md:block max-w-[100px] truncate">
              {user?.name}
            </span>
          </button>

          <AnimatePresence>
            {profileOpen && (
              <motion.div
                className="absolute right-0 top-full mt-2 w-52 card shadow-card-lg z-50 overflow-hidden py-1"
                initial={{ opacity: 0, y: -8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.95 }}
                transition={{ duration: 0.15 }}
              >
                <div className="px-4 py-2 border-b border-gray-100 dark:border-dark-700">
                  <p className="text-sm font-semibold text-gray-800 dark:text-white truncate">{user?.name}</p>
                  <p className="text-xs text-gray-400 truncate">{user?.email}</p>
                  <span className="badge badge-primary mt-1 capitalize">{user?.role}</span>
                </div>
                {[
                  { to: '/dashboard', icon: MdDashboard, label: 'Dashboard' },
                  { to: '/profile',   icon: MdPerson,    label: 'My Profile' },
                  { to: '/settings',  icon: MdSettings,  label: 'Settings' },
                ].map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-3 px-4 py-2 text-sm text-gray-600 dark:text-gray-300
                               hover:bg-gray-50 dark:hover:bg-dark-700 hover:text-primary-600 transition-colors"
                  >
                    <item.icon className="text-base" /> {item.label}
                  </Link>
                ))}
                <div className="border-t border-gray-100 dark:border-dark-700 mt-1">
                  <button
                    onClick={logout}
                    className="flex items-center gap-3 px-4 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 w-full transition-colors"
                  >
                    <MdLogout className="text-base" /> Logout
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
