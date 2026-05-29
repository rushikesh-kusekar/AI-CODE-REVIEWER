import axios from 'axios';

// Read backend URL from environment variables, fallback to local FastAPI default port 8000
const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://ai-code-reviewer-api-dhly.onrender.com';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to inject JWT authentication header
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

// Interceptor to handle specific HTTP errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Token is invalid, expired, or missing
      localStorage.removeItem('token');
    }
    return Promise.reject(error);
  }
);

export default api;
