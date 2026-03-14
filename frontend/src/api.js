import axios from 'axios';

const api = axios.create({
    baseURL: '/api', // Use relative path with proxy
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add response interceptor for error handling
api.interceptors.response.use(
    (response) => response,
    (error) => {
        console.error('API Error:', error.response ? error.response.data : error.message);
        return Promise.reject(error);
    }
);

export const searchJobs = async (params) => {
    const response = await api.post('/search', params);
    return response.data;
};

export const getRecommendations = async (params) => {
    const response = await api.post('/recommendations', params);
    return response.data;
};

export const getJobDetails = async (id) => {
    const response = await api.get(`/jobs/${id}`);
    return response.data;
};

export const getSearchHistory = async () => {
    const response = await api.get('/search/history');
    return response.data;
};

export const uploadResume = async (formData) => {
    const response = await api.post('/resume/upload', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data;
};

export default api;
