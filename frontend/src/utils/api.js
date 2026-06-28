import axios from 'axios';

const getBaseUrl = () => {
  // 1. If explicitly set in environment (e.g. Render), use it
  if (import.meta.env.VITE_API_URL) return import.meta.env.VITE_API_URL;
  
  // 2. If running locally, point to local backend
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    return 'http://localhost:5000/api';
  }
  
  // 3. Fallback for deployed frontend (Replace with your actual deployed backend URL)
  return 'https://your-backend-app.onrender.com/api';
};

const api = axios.create({
  baseURL: getBaseUrl(),
});

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
