import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';
const API_URL = `${API_BASE_URL}/rides`;

// Get auth token from localStorage
const getAuthToken = () => {
    return localStorage.getItem('token');
};

// Create axios instance with auth header
const axiosInstance = axios.create({
    baseURL: API_URL,
});

// Add token to requests
axiosInstance.interceptors.request.use((config) => {
    const token = getAuthToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Create a new ride
export const createRide = async (rideData) => {
    try {
        const response = await axiosInstance.post('/', rideData);
        return { success: true, data: response.data.data };
    } catch (error) {
        console.error('Error creating ride:', error);
        return {
            success: false,
            error: error.response?.data?.message || 'Erreur lors de la création du trajet',
        };
    }
};

// Search rides with filters
export const searchRides = async (params = {}) => {
    try {
        const response = await axiosInstance.get('/', { params });
        return { success: true, data: response.data };
    } catch (error) {
        console.error('Error searching rides:', error);
        return {
            success: false,
            error: error.response?.data?.message || 'Erreur lors de la recherche',
        };
    }
};

// Get ride by ID
export const getRideById = async (rideId) => {
    try {
        const response = await axiosInstance.get(`/${rideId}`);
        return { success: true, data: response.data.data };
    } catch (error) {
        console.error('Error fetching ride:', error);
        return {
            success: false,
            error: error.response?.data?.message || 'Erreur lors de la récupération du trajet',
        };
    }
};

// Get rides by driver
export const getRidesByDriver = async (driverId) => {
    try {
        const response = await axiosInstance.get(`/driver/${driverId}`);
        return { success: true, data: response.data.data };
    } catch (error) {
        console.error('Error fetching driver rides:', error);
        return {
            success: false,
            error: error.response?.data?.message || 'Erreur lors de la récupération',
        };
    }
};

// Get current driver's rides (dashboard)
export const getMyRides = async () => {
    try {
        const response = await axiosInstance.get('/my-rides');
        return { success: true, data: response.data.data };
    } catch (error) {
        console.error('Error fetching my rides:', error);
        return {
            success: false,
            error: error.response?.data?.message || 'Erreur lors de la récupération de vos trajets',
        };
    }
};

// Update ride
export const updateRide = async (rideId, updateData) => {
    try {
        const response = await axiosInstance.put(`/${rideId}`, updateData);
        return { success: true, data: response.data.data };
    } catch (error) {
        console.error('Error updating ride:', error);
        return {
            success: false,
            error: error.response?.data?.message || 'Erreur lors de la mise à jour',
        };
    }
};

// Cancel ride
export const cancelRide = async (rideId) => {
    try {
        const response = await axiosInstance.delete(`/${rideId}`);
        return { success: true, data: response.data.data };
    } catch (error) {
        console.error('Error canceling ride:', error);
        return {
            success: false,
            error: error.response?.data?.message || 'Erreur lors de l\'annulation',
        };
    }
};
