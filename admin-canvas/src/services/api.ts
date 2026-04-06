/**
 * API Configuration
 * Base axios instance with interceptors for auth
 */
import axios from 'axios';

// API Configuration - Dynamic for local network deployment
const API_URL = `http://${window.location.hostname}:5000/api`;

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Request interceptor - add token to all requests
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor - handle token expiry and licensing
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const status = error.response?.status;
        const data = error.response?.data;

        if (status === 401) {
            // Token expired - redirect to login
            localStorage.removeItem('token');
            localStorage.removeItem('refreshToken');
            localStorage.removeItem('user');
            if (window.location.pathname !== '/login') {
                window.location.href = '/login';
            }
        } else if (status === 403 && data?.code === 'LICENSE_REQUIRED') {
            // License required - redirect to activation
            if (window.location.pathname !== '/activate') {
                window.location.href = '/activate';
            }
        }
        return Promise.reject(error);
    }
);

export default api;
