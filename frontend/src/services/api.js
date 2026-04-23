import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'https://student-grievance-management-system-onbp.onrender.com/';

// Create axios instance
const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor – auto-attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('grievance_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor – handle token expiry globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid – clear storage
      const message = error.response?.data?.message || '';
      if (message.includes('expired') || message.includes('invalid') || message.includes('no token')) {
        localStorage.removeItem('grievance_token');
        localStorage.removeItem('grievance_user');
        // Reload to trigger redirect to login
        if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

// ─── Auth APIs ────────────────────────────────────────────────────────────────
export const registerAPI = (data) => api.post('/api/register', data);
export const loginAPI = (data) => api.post('/api/login', data);

// ─── Grievance APIs ───────────────────────────────────────────────────────────
export const createGrievanceAPI = (data) => api.post('/api/grievances', data);
export const getGrievancesAPI = (searchTitle = '') =>
  api.get('/api/grievances', { params: searchTitle ? { title: searchTitle } : {} });
export const getGrievanceByIdAPI = (id) => api.get(`/api/grievances/${id}`);
export const updateGrievanceAPI = (id, data) => api.put(`/api/grievances/${id}`, data);
export const deleteGrievanceAPI = (id) => api.delete(`/api/grievances/${id}`);

// ─── Admin APIs ───────────────────────────────────────────────────────────────
export const getAdminStatsAPI = () => api.get('/api/admin/stats');
export const getAdminGrievancesAPI = (params = {}) =>
  api.get('/api/admin/grievances', { params });
export const updateGrievanceStatusAPI = (id, status) =>
  api.put(`/api/admin/grievances/${id}/status`, { status });
export const getAdminStudentsAPI = () => api.get('/api/admin/students');

export default api;

