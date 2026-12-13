export const CATEGORIES = [
  'Food',
  'Transport',
  'Education',
  'Hostel / Rent',
  'Shopping',
  'Entertainment',
  'Health',
  'Other'
];

export const PAYMENT_METHODS = ['UPI', 'Cash', 'Debit Card', 'Net Banking', 'Wallet'];

export const CATEGORY_META = {
  Food: { icon: '🍔', color: '#0a9f50', bg: '#e6f6ed' },
  Transport: { icon: '🚌', color: '#2563eb', bg: '#eff6ff' },
  Travel: { icon: '🚌', color: '#2563eb', bg: '#eff6ff' },
  Education: { icon: '📚', color: '#7c3aed', bg: '#f5f3ff' },
  'Hostel / Rent': { icon: '🏠', color: '#d97706', bg: '#fffbeb' },
  Shopping: { icon: '🛍️', color: '#db2777', bg: '#fdf2f8' },
  Entertainment: { icon: '🎬', color: '#0891b2', bg: '#ecfeff' },
  Health: { icon: '💊', color: '#dc2626', bg: '#fef2f2' },
  Other: { icon: '📦', color: '#4b5563', bg: '#f3f4f6' }
};

export function getCategoryInfo(category) {
  return CATEGORY_META[category] || CATEGORY_META.Other;
}

export function formatINR(amount) {
  const num = Number(amount) || 0;
  const hasDecimals = num % 1 !== 0;
  return (
    '₹' +
    num.toLocaleString('en-IN', {
      minimumFractionDigits: hasDecimals ? 2 : 0,
      maximumFractionDigits: 2
    })
  );
}

export function toLocalISODate(dateObj = new Date()) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayISO() {
  return toLocalISODate(new Date());
}

export function daysAgoISO(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return toLocalISODate(d);
}

export function formatDateDisplay(isoDate) {
  if (!isoDate) return '—';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const dt = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  if (Number.isNaN(dt.getTime())) return isoDate;
  return dt.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

export function generateId(prefix = 'id') {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}
