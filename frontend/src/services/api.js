import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const extractApiError = (error, fallback = 'Something went wrong. Please try again.') => {
  if (!error) return fallback;
  const data = error.response?.data;
  if (data) {
    if (Array.isArray(data.errors) && data.errors.length > 0) {
      return data.errors[0].message || fallback;
    }
    if (data.error) return data.error;
    if (data.message) return data.message;
  }
  if (error.code === 'ECONNABORTED') {
    return 'Request timed out. Please check your connection and try again.';
  }
  if (error.request) {
    return 'Cannot connect to the server. Make sure the backend API is running.';
  }
  return fallback;
};

// Explicitly route the correct JWT based on the endpoint — prevents voter/admin token collision
api.interceptors.request.use(
  (config) => {
    const url = config.url || '';
    const isPublicAuth =
      url.startsWith('/voters/login') ||
      url.startsWith('/admin/login') ||
      url.startsWith('/results');

    if (isPublicAuth) {
      return config;
    }

    if (url.startsWith('/voters/verify-otp') || url.startsWith('/voters/resend-otp')) {
      const otpToken = sessionStorage.getItem('voterOtpToken');
      if (otpToken) {
        config.headers.Authorization = `Bearer ${otpToken}`;
      }
      return config;
    }

    if (url.startsWith('/admin')) {
      const adminToken = localStorage.getItem('adminToken');
      if (adminToken) {
        config.headers.Authorization = `Bearer ${adminToken}`;
      }
      return config;
    }

    if (url.startsWith('/voters')) {
      const voterToken = localStorage.getItem('voterToken');
      if (voterToken) {
        config.headers.Authorization = `Bearer ${voterToken}`;
      }
      return config;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Clean response interceptor without hard redirect loops during session checks
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    const skipAuthRedirect = Boolean(error.config?.skipAuthRedirect);

    if (status === 401 && !skipAuthRedirect) {
      const isAuthCheck =
        url.includes('/profile') ||
        url.includes('/login') ||
        url.includes('/verify-otp') ||
        url.includes('/resend-otp');

      if (!isAuthCheck) {
        if (url.startsWith('/admin')) {
          localStorage.removeItem('adminToken');
        } else if (url.startsWith('/voters')) {
          localStorage.removeItem('voterToken');
        }
      }
    }

    return Promise.reject(error);
  }
);

export const voterAPI = {
  login: (data) => api.post('/voters/login', data),
  verifyOTP: (otp) => api.post('/voters/verify-otp', { otp }),
  resendOTP: () => api.post('/voters/resend-otp'),
  getProfile: (config = {}) => api.get('/voters/profile', config),
  hasVoted: () => api.get('/voters/has-voted'),
  getReceipt: () => api.get('/voters/receipt'),
  getParties: () => api.get('/voters/parties'),
  castVote: (partyId) => api.post('/voters/vote', { party_id: partyId }),
};

export const adminAPI = {
  login: (data) => api.post('/admin/login', data),
  getProfile: (config = {}) => api.get('/admin/profile', config),
  getParties: () => api.get('/admin/parties'),
  createParty: (data) => api.post('/admin/parties', data),
  updateParty: (id, data) => api.put(`/admin/parties/${id}`, data),
  deleteParty: (id) => api.delete(`/admin/parties/${id}`),
  getElectionStatus: () => api.get('/admin/election-status'),
  updateElectionStatus: (payload) => api.put('/admin/election-status', payload),
  getStats: () => api.get('/admin/stats'),
  getVoters: (params = {}) => api.get('/admin/voters', { params }),
  createVoter: (data) => api.post('/admin/voters', data),
  updateVoter: (id, data) => api.put(`/admin/voters/${id}`, data),
  getActivityLogs: (params = {}) => api.get('/admin/activity-logs', { params }),
};

export const resultsAPI = {
  getStatus: () => api.get('/results/status'),
  getResults: () => api.get('/results'),
  getLeadingParty: () => api.get('/results/leading'),
};

export const healthAPI = {
  check: () => api.get('/health'),
};

export default api;
