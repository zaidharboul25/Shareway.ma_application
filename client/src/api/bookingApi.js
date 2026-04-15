import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api/bookings';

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

export const createBooking = async ({ rideId, seats }) => {
    try {
        const response = await axiosInstance.post('/', { rideId, seats });
        return { success: true, data: response.data.data };
    } catch (error) {
        console.error('Error creating booking:', error);
        return {
            success: false,
            error:
                error.response?.data?.message ||
                'Erreur lors de la création de la réservation',
        };
    }
};

