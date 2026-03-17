import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || '/api/v1';

const api = axios.create({
  baseURL:         BASE_URL,
  withCredentials: true,
  timeout:         15000,
  headers: { 'Content-Type': 'application/json' },
});

/* ── Request Interceptor ─────────────────────────────────────── */
api.interceptors.request.use(
  (config) => {
    const auth = JSON.parse(localStorage.getItem('rr-auth') || '{}');
    const token = auth?.state?.accessToken;
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

/* ── Response Interceptor (auto refresh) ────────────────────── */
let isRefreshing  = false;
let failedQueue   = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(p => error ? p.reject(error) : p.resolve(token));
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;

    if (error.response?.status === 401 && !original._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then(token => {
          original.headers.Authorization = `Bearer ${token}`;
          return api(original);
        });
      }

      original._retry = true;
      isRefreshing     = true;

      try {
        const { data } = await axios.post(`${BASE_URL}/auth/refresh`, {}, { withCredentials: true });
        const { accessToken } = data;

        // Update store
        const stored = JSON.parse(localStorage.getItem('rr-auth') || '{}');
        if (stored.state) {
          stored.state.accessToken = accessToken;
          localStorage.setItem('rr-auth', JSON.stringify(stored));
        }

        api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
        processQueue(null, accessToken);
        original.headers.Authorization = `Bearer ${accessToken}`;
        return api(original);
      } catch (err) {
        processQueue(err, null);
        // Clear auth state on refresh failure
        localStorage.removeItem('rr-auth');
        window.location.href = '/';
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

/* ── API Helper Methods ──────────────────────────────────────── */
export const authAPI = {
  login:           (d) => api.post('/auth/login', d),
  register:        (d) => api.post('/auth/register', d),
  logout:          ()  => api.post('/auth/logout'),
  getMe:           ()  => api.get('/auth/me'),
  forgotPassword:  (e) => api.post('/auth/forgot-password', { email: e }),
  resetPassword:   (token, pwd) => api.put(`/auth/reset-password/${token}`, { password: pwd }),
};

export const bookingAPI = {
  create:       (d)  => api.post('/bookings', d),
  getAll:       (p)  => api.get('/bookings', { params: p }),
  getOne:       (id) => api.get(`/bookings/${id}`),
  cancel:       (id, reason) => api.delete(`/bookings/${id}`, { data: { reason } }),
  updateStatus: (id, status, note) => api.patch(`/bookings/${id}/status`, { status, note }),
};

export const mechanicAPI = {
  getAll:    (p)  => api.get('/mechanics', { params: p }),
  getOne:    (id) => api.get(`/mechanics/${id}`),
  register:  (d)  => api.post('/mechanics/register', d),
  updateMe:  (d)  => api.patch('/mechanics/me', d),
};

export const serviceAPI = {
  getAll: ()    => api.get('/services'),
  getOne: (slug) => api.get(`/services/${slug}`),
};

export const paymentAPI = {
  createOrder: (d) => api.post('/payments/create-order', d),
  verify:      (d) => api.post('/payments/verify', d),
};

export const rewardAPI = {
  getMy:   ()    => api.get('/rewards/my'),
  redeem:  (pts) => api.post('/rewards/redeem', { points: pts }),
};

export const vehicleAPI = {
  getAll:  ()    => api.get('/vehicles'),
  add:     (d)   => api.post('/vehicles', d),
  remove:  (id)  => api.delete(`/vehicles/${id}`),
};

export const notifAPI = {
  getAll:  ()  => api.get('/notifications'),
  readAll: ()  => api.patch('/notifications/read-all'),
};

export const subscriptionAPI = {
  getPlans: ()     => api.get('/subscriptions/plans'),
  subscribe: (plan) => api.post('/subscriptions/subscribe', { plan }),
};

export default api;
