import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const aiClient = axios.create({
    baseURL: `${API_BASE_URL}/ai`,
});

aiClient.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const generateTrip = async (preferences) => {
    const { data } = await aiClient.post('/generate-trip', preferences);
    return data;
};

export const saveTrip = async (tripData) => {
    const { data } = await aiClient.post('/save-trip', tripData);
    return data;
};

export const getMyTrips = async () => {
    const { data } = await aiClient.get('/my-trips');
    return data;
};

// ===== LOCAL STORAGE (Mode Hors Ligne) =====
const OFFLINE_KEY = 'offline_trips';

export const saveOffline = (trip) => {
    const existing = getOfflineTrips();
    existing.unshift({ ...trip, savedAt: new Date().toISOString() });
    localStorage.setItem(OFFLINE_KEY, JSON.stringify(existing));
};

export const getOfflineTrips = () => {
    try {
        return JSON.parse(localStorage.getItem(OFFLINE_KEY)) || [];
    } catch {
        return [];
    }
};

export const removeOfflineTrip = (index) => {
    const trips = getOfflineTrips();
    trips.splice(index, 1);
    localStorage.setItem(OFFLINE_KEY, JSON.stringify(trips));
};
