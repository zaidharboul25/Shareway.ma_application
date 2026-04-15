import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api/requests';

const getAuthToken = () => localStorage.getItem('token');

const axiosInstance = axios.create({
    baseURL: API_BASE_URL,
});

axiosInstance.interceptors.request.use((config) => {
    const token = getAuthToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const createRideRequest = async (payload) => {
    try {
        const response = await axiosInstance.post('/', payload);
        return { success: true, data: response.data.data };
    } catch (error) {
        console.error('Error creating ride request:', error);
        return {
            success: false,
            error:
                error.response?.data?.message ||
                'Erreur lors de la création de la demande de trajet',
        };
    }
};

export const fetchRideRequests = async () => {
    try {
        const response = await axiosInstance.get('/');
        return { success: true, data: response.data.data };
    } catch (error) {
        console.error('Error fetching ride requests:', error);
        return {
            success: false,
            error:
                error.response?.data?.message ||
                'Erreur lors de la récupération des demandes de trajet',
        };
    }
};

