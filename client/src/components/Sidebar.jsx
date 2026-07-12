import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MdDashboard, MdAutoAwesome, MdBarChart, MdMap, MdChat, MdQuiz,
  MdDescription, MdBuild, MdRecordVoiceOver, MdCode, MdWork,
  MdBusiness, MdSchool, MdWorkspacePremium, MdAnalytics, MdPerson,
  MdSettings, MdGroup, MdNotifications, MdChevronLeft, MdChevronRight,
  MdClose, MdLogout,
} from 'react-icons/md';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { STUDENT_NAV, ADMIN_NAV, NAV_GROUPS } from '../utils/constants';
import { avatarUrl } from '../utils/helpers';
import clsx from 'clsx';

const ICON_MAP = {
  MdDashboard, MdAutoAwesome, MdBarChart, MdMap, MdChat, MdQuiz,
  MdDescription, MdBuild, MdRecordVoiceOver, MdCode, MdWork,
  MdBusiness, MdSchool, MdWorkspacePremium, MdAnalytics, MdPerson,
  MdSettings, MdGroup, MdNotifications,
};

const SidebarLink = ({ item, collapsed }) => {
  const Icon = ICON_MAP[item.icon] || MdDashboard;
  const { unreadCount } = useNotifications();
  const showBadge = item.path === '/settings' && unreadCount > 0;

  return (
    <NavLink
      to={item.path}
      end={item.path === '/dashboard' || item.path === '/admin'}
      className={({ isActive }) =>
        clsx('sidebar-link relative', isActive && 'sidebar-link-active')
      }
      title={collapsed ? item.label : undefined}
    >
      <span className="text-xl shrink-0 relative">
        <Icon />
        {showBadge && (
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white rounded-full text-[9px] flex items-center justify-center font-bold">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </span>
      <AnimatePresence initial={false}>
        {!collapsed && (
          <motion.span
            className="truncate text-sm"
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: 'auto' }}
            exit={{ opacity: 0, width: 0 }}
            transition={{ duration: 0.2 }}
          >
            {item.label}
          </motion.span>
        )}
      </AnimatePresence>
    </NavLink>
  );
};

const Sidebar = ({ open, collapsed, onClose, onToggleCollapse, isAdmin }) => {
  const { user, profile, logout } = useAuth();
  const nav = isAdmin ? ADMIN_NAV : STUDENT_NAV;

  // Group nav items
  const grouped = nav.reduce((acc, item) => {
    const g = item.group;
    if (!acc[g]) acc[g] = [];
    acc[g].push(item);
    return acc;
  }, {});

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={clsx(
          'fixed top-0 left-0 h-full z-30 hidden lg:flex flex-col',
          'bg-white dark:bg-dark-900 border-r border-gray-100 dark:border-dark-700',
          'transition-all duration-300 ease-in-out',
          collapsed ? 'w-[72px]' : 'w-[260px]'
        )}
      >
        <SidebarContent
          user={user}
          profile={profile}
          grouped={grouped}
          collapsed={collapsed}
          onToggleCollapse={onToggleCollapse}
          logout={logout}
        />
      </aside>

      {/* Mobile sidebar */}
      <AnimatePresence>
        {open && (
          <motion.aside
            className="fixed top-0 left-0 h-full z-30 w-[260px] flex flex-col lg:hidden
                       bg-white dark:bg-dark-900 border-r border-gray-100 dark:border-dark-700 shadow-2xl"
            initial={{ x: -260 }}
            animate={{ x: 0 }}
            exit={{ x: -260 }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-dark-700">
              <span className="font-bold text-gray-900 dark:text-white">Menu</span>
              <button onClick={onClose} className="btn-icon btn-ghost text-lg">
                <MdClose />
              </button>
            </div>
            <SidebarContent
              user={user}
              profile={profile}
              grouped={grouped}
              collapsed={false}
              onToggleCollapse={null}
              logout={logout}
            />
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
};

const SidebarContent = ({ user, profile, grouped, collapsed, onToggleCollapse, logout }) => (
  <div className="flex flex-col h-full overflow-hidden">
    {/* Header */}
    <div className={clsx('flex items-center border-b border-gray-100 dark:border-dark-700 shrink-0',
      collapsed ? 'justify-center py-4 px-2' : 'gap-3 px-4 py-4'
    )}>
      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center shrink-0">
        <MdAutoAwesome className="text-white text-lg" />
      </div>
      <AnimatePresence initial={false}>
        {!collapsed && (
          <motion.div
            className="overflow-hidden"
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: 'auto' }}
            exit={{ opacity: 0, width: 0 }}
          >
            <p className="text-sm font-bold text-gray-900 dark:text-white whitespace-nowrap">Career Guidance</p>
            <p className="text-xs text-gray-400 whitespace-nowrap">AI-Powered Advisor</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>

    {/* Nav links */}
    <nav className="flex-1 overflow-y-auto overflow-x-hidden px-2 py-3 scrollbar-hide space-y-1">
      {Object.entries(grouped).map(([group, items]) => (
        <div key={group} className="mb-2">
          <AnimatePresence initial={false}>
            {!collapsed && (
              <motion.p
                className="px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-gray-400 dark:text-gray-500"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                {NAV_GROUPS[group] || group}
              </motion.p>
            )}
          </AnimatePresence>
          {items.map((item) => (
            <SidebarLink key={item.path} item={item} collapsed={collapsed} />
          ))}
        </div>
      ))}
    </nav>

    {/* User profile */}
    <div className={clsx(
      'border-t border-gray-100 dark:border-dark-700 shrink-0',
      collapsed ? 'p-2' : 'p-3'
    )}>
      <div className={clsx('flex items-center gap-3', collapsed && 'justify-center')}>
        <img
          src={avatarUrl(user?.avatar, user?.name)}
          alt={user?.name}
          className="w-9 h-9 rounded-full object-cover shrink-0 border-2 border-primary-200 dark:border-primary-800"
        />
        <AnimatePresence initial={false}>
          {!collapsed && (
            <motion.div
              className="flex-1 min-w-0 overflow-hidden"
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              exit={{ opacity: 0, width: 0 }}
            >
              <p className="text-sm font-semibold text-gray-800 dark:text-gray-100 truncate">{user?.name}</p>
              <p className="text-xs text-gray-400 truncate capitalize">{user?.role}</p>
            </motion.div>
          )}
        </AnimatePresence>
        <AnimatePresence initial={false}>
          {!collapsed && (
            <motion.button
              onClick={logout}
              className="btn-icon btn-ghost text-gray-400 hover:text-red-500 shrink-0"
              title="Logout"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <MdLogout />
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* Collapse toggle (desktop only) */}
      {onToggleCollapse && (
        <button
          onClick={onToggleCollapse}
          className={clsx(
            'mt-3 w-full flex items-center justify-center gap-2 py-1.5 rounded-lg text-xs',
            'text-gray-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20',
            'transition-colors duration-150'
          )}
        >
          {collapsed ? <MdChevronRight className="text-base" /> : (
            <>
              <MdChevronLeft className="text-base" />
              <span>Collapse</span>
            </>
          )}
        </button>
      )}
    </div>
  </div>
);

export default Sidebar;
