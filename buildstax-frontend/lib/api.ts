import axios from 'axios';
import Cookies from 'js-cookie';

// Use environment variable or fallback to localhost
const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api';

const api = axios.create({
    baseURL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add token
api.interceptors.request.use(
    (config) => {
        // Try getting token from cookie first, then localStorage (if used)
        const token = Cookies.get('token') || localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor for error handling (optional but recommended)
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            // Handle unauthorized access (e.g., redirect to login)
            // console.warn('Unauthorized access - redirecting to login...');
        }
        return Promise.reject(error);
    }
);

export default api;
