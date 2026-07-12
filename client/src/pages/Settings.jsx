import { useState, useEffect } from 'react';
import { MdSettings, MdNotifications, MdSecurity, MdPalette, MdSave, MdDelete } from 'react-icons/md';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useNotifications } from '../context/NotificationContext';
import { userAPI, authAPI } from '../services/api';
import PageHeader from '../components/ui/PageHeader';
import { Spinner } from '../components/ui/LoadingSpinner';
import toast from 'react-hot-toast';

const Settings = () => {
  const { user, updateUser, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { notifications, unreadCount, fetchNotifications, markAllRead, deleteAll } = useNotifications();

  const [tab, setTab] = useState('notifications');
  const [notifPrefs, setNotifPrefs] = useState(user?.notificationPreferences || {
    email: true, inApp: true, learningReminder: true, interviewReminder: true,
    assessmentReminder: true, goalReminder: true,
  });
  const [saving, setSaving] = useState(false);
  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwdLoading, setPwdLoading] = useState(false);

  useEffect(() => { fetchNotifications(); }, []);

  const saveNotifPrefs = async () => {
    setSaving(true);
    try {
      const res = await userAPI.updateUser({ notificationPreferences: notifPrefs });
      updateUser({ notificationPreferences: notifPrefs });
      toast.success('Notification preferences saved!');
    } catch { toast.error('Failed to save preferences'); }
    finally { setSaving(false); }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      return toast.error('Passwords do not match');
    }
    setPwdLoading(true);
    try {
      await authAPI.changePassword({ currentPassword: pwdForm.currentPassword, newPassword: pwdForm.newPassword, confirmPassword: pwdForm.confirmPassword });
      toast.success('Password changed successfully!');
      setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) { toast.error(err.message || 'Failed to change password'); }
    finally { setPwdLoading(false); }
  };

  const tabs = [
    { id: 'notifications', label: 'Notifications', icon: <MdNotifications /> },
    { id: 'security',      label: 'Security',      icon: <MdSecurity /> },
    { id: 'appearance',    label: 'Appearance',    icon: <MdPalette /> },
  ];

  const Toggle = ({ checked, onChange, label, desc }) => (
    <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-dark-700 last:border-0">
      <div>
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</p>
        {desc && <p className="text-xs text-gray-400 mt-0.5">{desc}</p>}
      </div>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`relative w-12 h-6 rounded-full transition-colors duration-200 ${checked ? 'bg-primary-600' : 'bg-gray-200 dark:bg-dark-600'}`}
      >
        <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${checked ? 'translate-x-6' : 'translate-x-0'}`} />
      </button>
    </div>
  );

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" subtitle="Manage your account preferences" icon={MdSettings} />

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 dark:bg-dark-800 rounded-xl p-1 w-fit">
        {tabs.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all
              ${tab === t.id ? 'bg-white dark:bg-dark-700 text-primary-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* Notifications tab */}
      {tab === 'notifications' && (
        <div className="space-y-5">
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-800 dark:text-white">Notification Preferences</h3>
            </div>
            <Toggle label="Email Notifications" desc="Receive updates via email"
              checked={notifPrefs.email} onChange={(v) => setNotifPrefs(p => ({...p, email: v}))} />
            <Toggle label="In-App Notifications" desc="Show notifications in the app"
              checked={notifPrefs.inApp} onChange={(v) => setNotifPrefs(p => ({...p, inApp: v}))} />
            <Toggle label="Learning Reminders" desc="Reminders to continue your learning roadmap"
              checked={notifPrefs.learningReminder} onChange={(v) => setNotifPrefs(p => ({...p, learningReminder: v}))} />
            <Toggle label="Interview Reminders" desc="Upcoming interview preparation reminders"
              checked={notifPrefs.interviewReminder} onChange={(v) => setNotifPrefs(p => ({...p, interviewReminder: v}))} />
            <Toggle label="Assessment Reminders" desc="Reminders to take pending assessments"
              checked={notifPrefs.assessmentReminder} onChange={(v) => setNotifPrefs(p => ({...p, assessmentReminder: v}))} />
            <Toggle label="Goal Reminders" desc="Reminders about your upcoming goal deadlines"
              checked={notifPrefs.goalReminder} onChange={(v) => setNotifPrefs(p => ({...p, goalReminder: v}))} />
            <div className="mt-4">
              <button onClick={saveNotifPrefs} disabled={saving} className="btn-primary">
                {saving ? <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Saving...</span> : <><MdSave /> Save Preferences</>}
              </button>
            </div>
          </div>

          {/* Notification list */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-800 dark:text-white">
                Recent Notifications
                {unreadCount > 0 && <span className="ml-2 badge badge-primary">{unreadCount} new</span>}
              </h3>
              <div className="flex gap-2">
                {unreadCount > 0 && <button onClick={markAllRead} className="btn-secondary btn-xs">Mark all read</button>}
                {notifications.length > 0 && <button onClick={deleteAll} className="btn-danger btn-xs"><MdDelete /> Clear all</button>}
              </div>
            </div>
            {notifications.length === 0 ? (
              <p className="text-gray-400 text-sm text-center py-8">No notifications yet</p>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {notifications.map((n) => (
                  <div key={n._id} className={`p-3 rounded-xl border transition-colors ${!n.isRead ? 'bg-primary-50/50 dark:bg-primary-900/10 border-primary-100 dark:border-primary-900/30' : 'border-gray-100 dark:border-dark-700'}`}>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className={`text-sm font-medium ${!n.isRead ? 'text-gray-900 dark:text-white' : 'text-gray-600 dark:text-gray-300'}`}>{n.title}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{n.message}</p>
                      </div>
                      {!n.isRead && <span className="w-2 h-2 bg-primary-500 rounded-full shrink-0 mt-1.5" />}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Security tab */}
      {tab === 'security' && (
        <div className="card p-6">
          <h3 className="font-semibold text-gray-800 dark:text-white mb-5">Change Password</h3>
          <form onSubmit={handlePasswordChange} className="space-y-4 max-w-md">
            {[
              { key: 'currentPassword', label: 'Current Password', placeholder: 'Enter current password' },
              { key: 'newPassword',     label: 'New Password',     placeholder: 'Min 8 chars, A-Z, a-z, 0-9' },
              { key: 'confirmPassword', label: 'Confirm New Password', placeholder: 'Re-enter new password' },
            ].map((f) => (
              <div key={f.key}>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">{f.label}</label>
                <input
                  type="password"
                  value={pwdForm[f.key]}
                  onChange={(e) => setPwdForm(p => ({...p, [f.key]: e.target.value}))}
                  placeholder={f.placeholder}
                  className="input"
                  required
                />
              </div>
            ))}
            <button type="submit" disabled={pwdLoading} className="btn-primary">
              {pwdLoading ? <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Updating...</span> : 'Update Password'}
            </button>
          </form>
          <div className="mt-8 pt-6 border-t border-gray-100 dark:border-dark-700">
            <h3 className="font-semibold text-gray-800 dark:text-white mb-2">Account</h3>
            <p className="text-sm text-gray-500 mb-4">Email: <span className="font-medium text-gray-700 dark:text-gray-300">{user?.email}</span></p>
            <button onClick={logout} className="btn-danger btn-sm">Sign Out</button>
          </div>
        </div>
      )}

      {/* Appearance tab */}
      {tab === 'appearance' && (
        <div className="card p-6">
          <h3 className="font-semibold text-gray-800 dark:text-white mb-5">Appearance</h3>
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Theme</p>
              <div className="grid grid-cols-2 gap-3 max-w-xs">
                {[
                  { id: 'light', label: '☀️ Light Mode', active: !isDark },
                  { id: 'dark',  label: '🌙 Dark Mode',  active: isDark },
                ].map((t) => (
                  <button key={t.id} onClick={toggleTheme}
                    className={`p-4 rounded-xl border-2 text-sm font-medium transition-all ${t.active ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300' : 'border-gray-200 dark:border-dark-600 text-gray-600 dark:text-gray-400 hover:border-primary-300'}`}>
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
