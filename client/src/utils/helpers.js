import { format, formatDistanceToNow, parseISO } from 'date-fns';

// Format date
export const formatDate = (date, fmt = 'MMM dd, yyyy') => {
  if (!date) return '';
  try {
    return format(typeof date === 'string' ? parseISO(date) : date, fmt);
  } catch { return ''; }
};

// Relative time
export const timeAgo = (date) => {
  if (!date) return '';
  try {
    return formatDistanceToNow(typeof date === 'string' ? parseISO(date) : date, { addSuffix: true });
  } catch { return ''; }
};

// Truncate string
export const truncate = (str, max = 80) => {
  if (!str) return '';
  return str.length > max ? `${str.substring(0, max)}...` : str;
};

// Capitalize first letter
export const capitalize = (str) => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
};

// Title case
export const toTitleCase = (str) => {
  if (!str) return '';
  return str.replace(/\w\S*/g, (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase());
};

// Format currency (Indian)
export const formatINR = (amount) => {
  if (!amount) return '₹0';
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
};

// Format large number
export const formatNumber = (num) => {
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000)     return `${(num / 1_000).toFixed(1)}K`;
  return String(num);
};

// Get score color
export const getScoreColor = (score) => {
  if (score >= 80) return 'text-green-600 dark:text-green-400';
  if (score >= 60) return 'text-yellow-600 dark:text-yellow-400';
  if (score >= 40) return 'text-orange-600 dark:text-orange-400';
  return 'text-red-600 dark:text-red-400';
};

// Get score bg color
export const getScoreBg = (score) => {
  if (score >= 80) return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300';
  if (score >= 60) return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300';
  if (score >= 40) return 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300';
  return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300';
};

// Get progress bar color
export const getProgressColor = (pct) => {
  if (pct >= 80) return 'from-green-400 to-green-600';
  if (pct >= 60) return 'from-yellow-400 to-yellow-600';
  if (pct >= 40) return 'from-orange-400 to-orange-600';
  return 'from-red-400 to-red-600';
};

// Clamp
export const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

// Array to comma list
export const toList = (arr, limit = 0) => {
  if (!arr || !arr.length) return 'None';
  const items = limit ? arr.slice(0, limit) : arr;
  return items.join(', ') + (limit && arr.length > limit ? ` +${arr.length - limit} more` : '');
};

// Get initials from name
export const getInitials = (name = '') => {
  return name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase();
};

// Download JSON as file
export const downloadJSON = (data, filename = 'export.json') => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};

// Build avatar URL
export const avatarUrl = (avatar, name = 'U') => {
  if (avatar && avatar.startsWith('/uploads')) return `${import.meta.env.VITE_API_URL?.replace('/api', '') || ''}${avatar}`;
  if (avatar) return avatar;
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=6366f1&color=fff&size=200`;
};

// Parse comma-separated string to array
export const parseCSV = (str) =>
  str ? str.split(',').map((s) => s.trim()).filter(Boolean) : [];

// Smooth scroll to element
export const scrollToId = (id) => {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

// Generate random color from string
export const stringToColor = (str = '') => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const colors = ['#6366f1', '#d946ef', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];
  return colors[Math.abs(hash) % colors.length];
};
