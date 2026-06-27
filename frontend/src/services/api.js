import axios from 'axios';
import toast from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
console.log('API URL:', API_URL);
console.log('Environment:', import.meta.env);
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    const voterToken = localStorage.getItem('voterToken');
    const adminToken = localStorage.getItem('adminToken');
    const token = voterToken || adminToken;
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      switch (error.response.status) {
        case 401:
          if (window.location.pathname.includes('/admin')) {
            localStorage.removeItem('adminToken');
            window.location.href = '/admin/login';
          } else {
            localStorage.removeItem('voterToken');
            window.location.href = '/voter/login';
          }
          toast.error('Session expired. Please login again.');
          break;
        case 403:
          toast.error(error.response.data.error || 'Access denied');
          break;
        default:
          toast.error(error.response.data.error || 'An error occurred');
      }
    } else if (error.request) {
      toast.error('Cannot connect to server. Please check your connection.');
    } else {
      toast.error('An unexpected error occurred');
    }
    return Promise.reject(error);
  }
);

// Add a debug interceptor to see all requests
api.interceptors.request.use(
  (config) => {
    console.log('📤 Request:', config.method.toUpperCase(), config.url);
    console.log('📤 Headers:', config.headers);
    return config;
  },
  (error) => {
    console.error('📤 Request error:', error);
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    console.log('📥 Response:', response.status, response.config.url);
    console.log('📥 Data:', response.data);
    return response;
  },
  (error) => {
    console.error('📥 Response error:', error);
    return Promise.reject(error);
  }
);

export const voterAPI = {
  login: (data) => api.post('/voters/login', data),
  verifyOTP: (otp) => api.post('/voters/verify-otp', { otp }),
  getProfile: () => api.get('/voters/profile'),
  hasVoted: () => api.get('/voters/has-voted'),
  getParties: () => api.get('/voters/parties'),
  castVote: (partyId) => api.post('/voters/vote', { party_id: partyId }),
};

export const adminAPI = {
  login: (data) => api.post('/admin/login', data),
  getProfile: () => api.get('/admin/profile'),
  getParties: () => api.get('/admin/parties'),
  createParty: (data) => api.post('/admin/parties', data),
  updateParty: (id, data) => api.put(`/admin/parties/${id}`, data),
  deleteParty: (id) => api.delete(`/admin/parties/${id}`),
  getElectionStatus: () => api.get('/admin/election-status'),
  updateElectionStatus: (status) => api.put('/admin/election-status', { status }),
  getStats: () => api.get('/admin/stats'),
  getVoters: () => api.get('/admin/voters'),
};

export const resultsAPI = {
  getResults: () => api.get('/results'),
  getLeadingParty: () => api.get('/results/leading'),
};

export default api;