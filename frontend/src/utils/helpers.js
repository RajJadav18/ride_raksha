/* ── Formatting ─────────────────────────────────────────────── */

export const formatCurrency = (amount, currency = 'INR') =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount);

export const formatDate = (date, opts = {}) =>
  new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', ...opts }).format(new Date(date));

export const formatTime = (date) =>
  new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }).format(new Date(date));

export const formatRelative = (date) => {
  const diff  = Date.now() - new Date(date).getTime();
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);
  if (mins  < 1)  return 'Just now';
  if (mins  < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days  < 7)  return `${days}d ago`;
  return formatDate(date);
};

/* ── String Utils ────────────────────────────────────────────── */

export const initials = (name = '') =>
  name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

export const capitalize = (str = '') =>
  str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();

export const slugToTitle = (slug = '') =>
  slug.split('_').map(capitalize).join(' ');

export const truncate = (str = '', max = 80) =>
  str.length > max ? str.slice(0, max) + '…' : str;

/* ── Validation ──────────────────────────────────────────────── */

export const isValidPhone = (phone) => /^[6-9]\d{9}$/.test(phone);
export const isValidEmail = (email) => /^\S+@\S+\.\S+$/.test(email);
export const isValidPin   = (pin)   => /^\d{6}$/.test(pin);

/* ── Geo Utils ───────────────────────────────────────────────── */

export const getDistanceKm = (lat1, lon1, lat2, lon2) => {
  const R    = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a    = Math.sin(dLat / 2) ** 2 +
               Math.cos((lat1 * Math.PI) / 180) *
               Math.cos((lat2 * Math.PI) / 180) *
               Math.sin(dLon / 2) ** 2;
  return (R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1);
};

export const getCurrentLocation = () =>
  new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('Geolocation not supported'));
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ lat: coords.latitude, lng: coords.longitude }),
      reject,
      { timeout: 10000 }
    );
  });

/* ── Storage ─────────────────────────────────────────────────── */

export const storage = {
  get:    (k)    => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set:    (k, v) => localStorage.setItem(k, JSON.stringify(v)),
  remove: (k)    => localStorage.removeItem(k),
  clear:  ()     => localStorage.clear(),
};

/* ── Reward Helpers ──────────────────────────────────────────── */

export const getRewardLevel = (points) => {
  if (points >= 10000) return { name: 'Diamond',  icon: '💠', color: '#B9F2FF', next: null, progress: 100 };
  if (points >= 6000)  return { name: 'Platinum', icon: '💎', color: '#E5E4E2', next: 10000, progress: ((points - 6000) / 4000) * 100 };
  if (points >= 3000)  return { name: 'Gold',     icon: '🥇', color: '#FFD700', next: 6000,  progress: ((points - 3000) / 3000) * 100 };
  if (points >= 1000)  return { name: 'Silver',   icon: '🥈', color: '#C0C0C0', next: 3000,  progress: ((points - 1000) / 2000) * 100 };
  return                      { name: 'Bronze',   icon: '🥉', color: '#CD7F32', next: 1000,  progress: (points / 1000) * 100 };
};

export const getPointsForService = (amount) => Math.round(amount / 10);
