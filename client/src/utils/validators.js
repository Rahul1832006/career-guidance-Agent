// Email
export const isValidEmail = (email) => /^\S+@\S+\.\S+$/.test(email);

// Password strength
export const passwordStrength = (password) => {
  if (!password) return { score: 0, label: '', color: '' };
  let score = 0;
  if (password.length >= 8)            score++;
  if (password.length >= 12)           score++;
  if (/[A-Z]/.test(password))          score++;
  if (/[a-z]/.test(password))          score++;
  if (/[0-9]/.test(password))          score++;
  if (/[^A-Za-z0-9]/.test(password))   score++;

  const levels = [
    { label: 'Very Weak', color: 'bg-red-500' },
    { label: 'Weak',      color: 'bg-orange-500' },
    { label: 'Fair',      color: 'bg-yellow-500' },
    { label: 'Good',      color: 'bg-blue-500' },
    { label: 'Strong',    color: 'bg-green-500' },
    { label: 'Very Strong', color: 'bg-green-600' },
  ];

  const idx = Math.min(score, 5);
  return { score, ...levels[idx], percentage: Math.round((score / 6) * 100) };
};

// Phone number
export const isValidPhone = (phone) =>
  /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/.test(phone);

// URL
export const isValidUrl = (url) => {
  try { new URL(url); return true; } catch { return false; }
};

// CGPA range
export const isValidCGPA = (cgpa) => {
  const n = parseFloat(cgpa);
  return !isNaN(n) && n >= 0 && n <= 10;
};

// Non-empty
export const isRequired = (val) => {
  if (val === null || val === undefined) return false;
  if (typeof val === 'string')  return val.trim().length > 0;
  if (Array.isArray(val))       return val.length > 0;
  return true;
};

// Form validation rules for react-hook-form
export const rules = {
  required: { required: 'This field is required' },
  email: {
    required: 'Email is required',
    pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email address' },
  },
  password: {
    required: 'Password is required',
    minLength: { value: 8, message: 'Password must be at least 8 characters' },
    pattern: {
      value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      message: 'Must contain uppercase, lowercase, and a number',
    },
  },
  name: {
    required: 'Name is required',
    minLength: { value: 2, message: 'Name must be at least 2 characters' },
    maxLength: { value: 50, message: 'Name cannot exceed 50 characters' },
  },
  cgpa: {
    validate: (v) => !v || isValidCGPA(v) || 'CGPA must be between 0 and 10',
  },
};
