import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL?.trim();

const api = axios.create({
  baseURL: API_URL || undefined,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors and connection issues
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle connection errors gracefully
    if (error.code === 'ECONNREFUSED' || error.message?.includes('Network Error')) {
      console.warn('Backend server is not running. Please start the backend server on port 5000.');
      // Don't redirect on connection errors, just log
      return Promise.reject(error);
    }
    
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;