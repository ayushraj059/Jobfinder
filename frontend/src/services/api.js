import axios from 'axios';
import toast from 'react-hot-toast';

const API_BASE_URL = window.location.hostname === 'localhost' ? 'http://localhost:8000' : 'http://localhost:8000';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor
api.interceptors.request.use(
    (config) => {
        // You can add auth tokens here if needed
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor
api.interceptors.response.use(
    (response) => response.data,
    (error) => {
        const message = error.response?.data?.detail || 'An error occurred';
        toast.error(message);
        return Promise.reject(error);
    }
);

export const searchJobs = async (query, location = '', skills = [], salaryMin, salaryMax) => {
    return api.post('/api/search', {
        query,
        location,
        skills,
        salary_min: salaryMin,
        salary_max: salaryMax,
    });
};

export const getRecommendations = async (skills, preferredLocation, salaryMin, salaryMax) => {
    return api.post('/api/recommendations', {
        skills,
        preferred_location: preferredLocation,
        salary_min: salaryMin,
        salary_max: salaryMax,
    });
};

export const getJobDetails = async (jobId) => {
    return api.get(`/api/jobs/${jobId}`);
};

export const getSearchHistory = async (limit = 10) => {
    return api.get(`/api/search/history?limit=${limit}`);
};

export default api;
