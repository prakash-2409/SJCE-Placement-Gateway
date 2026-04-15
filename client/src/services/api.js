import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor — handle auth errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const data = error.response?.data;

    // If session expired or invalid, redirect to login
    if (error.response?.status === 401) {
      // Only redirect if not already on login page
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }

    // If first-login guard triggers, let the component handle it
    if (data?.mustChangePassword) {
      // This will be caught by AuthContext
      return Promise.reject({ ...error, mustChangePassword: true });
    }

    return Promise.reject(error);
  }
);

export default api;
