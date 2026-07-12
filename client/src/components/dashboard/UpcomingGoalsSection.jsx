import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MdFlag, MdAdd, MdArrowForward, MdCheckCircle,
  MdSchedule, MdRadioButtonUnchecked,
} from 'react-icons/md';
import { userAPI } from '../../services/api';
import { formatDate, timeAgo } from '../../utils/helpers';
import Modal from '../ui/Modal';
import toast from 'react-hot-toast';

const STATUS_STYLES = {
  'pending':     { badge: 'badge-info',    icon: <MdRadioButtonUnchecked className="text-blue-400" /> },
  'in-progress': { badge: 'badge-warning', icon: <MdSchedule className="text-yellow-400" /> },
  'completed':   { badge: 'badge-success', icon: <MdCheckCircle className="text-green-400" /> },
};

export const UpcomingGoalsSkeleton = () => (
  <div className="card p-5 animate-pulse">
    <div className="flex items-center justify-between mb-4">
      <div className="skeleton h-4 w-28" />
      <div className="skeleton h-7 w-20 rounded-lg" />
    </div>
    {Array.from({ length: 3 }).map((_, i) => (
      <div key={i} className="flex items-start gap-3 mb-3 last:mb-0">
        <div className="skeleton w-5 h-5 rounded-full shrink-0 mt-0.5" />
        <div className="flex-1">
          <div className="skeleton h-3 w-3/4 mb-1.5" />
          <div className="skeleton h-2.5 w-24" />
        </div>
        <div className="skeleton h-5 w-16 rounded-full" />
      </div>
    ))}
  </div>
);

const GoalRow = ({ goal, onMarkDone, index }) => {
  const { badge, icon } = STATUS_STYLES[goal.status] ?? STATUS_STYLES.pending;
  const isOverdue =
    goal.targetDate &&
    goal.status !== 'completed' &&
    new Date(goal.targetDate) < new Date();

  return (
    <motion.div
      className="flex items-start gap-2.5 py-2.5 border-b border-gray-100 dark:border-dark-700 last:border-0"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
    >
      <button
        onClick={() => goal.status !== 'completed' && onMarkDone(goal._id)}
        className="mt-0.5 shrink-0 hover:scale-110 transition-transform"
        title={goal.status === 'completed' ? 'Done' : 'Mark as done'}
      >
        {icon}
      </button>

      <div className="flex-1 min-w-0">
        <p className={`text-sm font-medium leading-snug truncate ${
          goal.status === 'completed'
            ? 'line-through text-gray-400 dark:text-gray-500'
            : 'text-gray-800 dark:text-gray-100'
        }`}>
          {goal.title}
        </p>
        {goal.targetDate && (
          <p className={`text-[11px] mt-0.5 ${
            isOverdue ? 'text-red-400 font-medium' : 'text-gray-400 dark:text-gray-500'
          }`}>
            {isOverdue ? '⚠ Overdue · ' : ''}
            {formatDate(goal.targetDate)}
          </p>
        )}
      </div>

      <span className={`badge ${badge} text-[10px] shrink-0 self-start mt-0.5`}>
        {goal.status}
      </span>
    </motion.div>
  );
};

const UpcomingGoalsSection = ({ goals: initialGoals = [], onRefresh }) => {
  const [goals, setGoals]         = useState(initialGoals);
  const [addModal, setAddModal]   = useState(false);
  const [saving, setSaving]       = useState(false);
  const [goalForm, setGoalForm]   = useState({ title: '', description: '', targetDate: '' });

  // Keep in sync if parent refreshes
  if (JSON.stringify(initialGoals.map(g => g._id)) !== JSON.stringify(goals.map(g => g._id))) {
    setGoals(initialGoals);
  }

  const handleMarkDone = async (goalId) => {
    try {
      const res = await userAPI.updateGoal(goalId, { status: 'completed' });
      setGoals(res.data.data.goals ?? goals.map((g) =>
        g._id === goalId ? { ...g, status: 'completed' } : g
      ));
      toast.success('Goal marked as completed! 🎉');
      onRefresh?.();
    } catch {
      toast.error('Could not update goal');
    }
  };

  const handleAddGoal = async () => {
    if (!goalForm.title.trim()) return toast.error('Goal title is required');
    setSaving(true);
    try {
      const res = await userAPI.addGoal(goalForm);
      setGoals(res.data.data.goals ?? goals);
      setAddModal(false);
      setGoalForm({ title: '', description: '', targetDate: '' });
      toast.success('Goal added!');
      onRefresh?.();
    } catch {
      toast.error('Failed to add goal');
    } finally {
      setSaving(false);
    }
  };

  // Only show non-completed goals in the dashboard (max 5)
  const displayed = goals.filter((g) => g.status !== 'completed').slice(0, 5);
  const completedCount = goals.filter((g) => g.status === 'completed').length;

  return (
    <>
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-800 dark:text-white text-sm flex items-center gap-1.5">
            <MdFlag className="text-orange-500" />
            Upcoming Goals
            {completedCount > 0 && (
              <span className="badge badge-success text-[10px] ml-1">
                {completedCount} done
              </span>
            )}
          </h3>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setAddModal(true)}
              className="btn-primary btn-xs"
            >
              <MdAdd /> Add
            </button>
            <Link
              to="/profile"
              className="text-xs text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-0.5"
            >
              All <MdArrowForward className="text-sm" />
            </Link>
          </div>
        </div>

        {displayed.length === 0 ? (
          <div className="text-center py-5">
            <MdFlag className="text-4xl text-gray-200 dark:text-dark-600 mx-auto mb-2" />
            <p className="text-sm text-gray-400 dark:text-gray-500 mb-3">
              {completedCount > 0
                ? `All ${completedCount} goals completed! Add new ones.`
                : 'No goals set yet. Add your first goal!'}
            </p>
            <button onClick={() => setAddModal(true)} className="btn-primary btn-sm">
              <MdAdd /> Add Goal
            </button>
          </div>
        ) : (
          <div>
            {displayed.map((g, i) => (
              <GoalRow key={g._id} goal={g} onMarkDone={handleMarkDone} index={i} />
            ))}
            {goals.filter(g => g.status !== 'completed').length > 5 && (
              <Link
                to="/profile"
                className="block text-center text-xs text-primary-600 dark:text-primary-400 hover:underline mt-2"
              >
                View all goals in Profile
              </Link>
            )}
          </div>
        )}
      </div>

      {/* Add goal modal */}
      <Modal
        open={addModal}
        onClose={() => setAddModal(false)}
        title="Add New Goal"
        size="sm"
        footer={
          <>
            <button className="btn-secondary" onClick={() => setAddModal(false)}>
              Cancel
            </button>
            <button className="btn-primary" onClick={handleAddGoal} disabled={saving}>
              {saving
                ? <span className="flex items-center gap-2"><span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />Saving...</span>
                : 'Add Goal'}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">
              Goal Title <span className="text-red-500">*</span>
            </label>
            <input
              value={goalForm.title}
              onChange={(e) => setGoalForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="e.g. Land an internship at Google"
              className="input"
              maxLength={100}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">
              Description
            </label>
            <textarea
              value={goalForm.description}
              onChange={(e) => setGoalForm((f) => ({ ...f, description: e.target.value }))}
              rows={2}
              placeholder="Describe your goal..."
              className="input resize-none"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1.5">
              Target Date
            </label>
            <input
              value={goalForm.targetDate}
              onChange={(e) => setGoalForm((f) => ({ ...f, targetDate: e.target.value }))}
              type="date"
              className="input"
              min={new Date().toISOString().split('T')[0]}
            />
          </div>
        </div>
      </Modal>
    </>
  );
};

export default UpcomingGoalsSection;
