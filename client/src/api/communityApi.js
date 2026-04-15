import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';
const API_URL = `${API_BASE_URL}/community`;

const getAuthToken = () => localStorage.getItem('token');

const axiosInstance = axios.create({
    baseURL: API_URL,
});

axiosInstance.interceptors.request.use((config) => {
    const token = getAuthToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const fetchGroups = async () => {
    try {
        const response = await axiosInstance.get('/groups');
        return { success: true, data: response.data.data };
    } catch (error) {
        console.error('Error fetching groups:', error);
        return {
            success: false,
            error: error.response?.data?.message || 'Erreur lors de la récupération des groupes',
        };
    }
};

export const fetchFeed = async () => {
    try {
        const response = await axiosInstance.get('/feed');
        return { success: true, data: response.data.data };
    } catch (error) {
        console.error('Error fetching feed:', error);
        return {
            success: false,
            error: error.response?.data?.message || 'Erreur lors de la récupération du fil',
        };
    }
};

export const createCommunityPost = async (payload) => {
    try {
        const response = await axiosInstance.post('/post', payload);
        return { success: true, data: response.data.data };
    } catch (error) {
        console.error('Error creating post:', error);
        return {
            success: false,
            error: error.response?.data?.message || 'Erreur lors de la création du post',
        };
    }
};

export const joinCommunityGroup = async (groupId) => {
    try {
        const response = await axiosInstance.post(`/join/${groupId}`);
        return { success: true, data: response.data.data };
    } catch (error) {
        console.error('Error joining group:', error);
        return {
            success: false,
            error: error.response?.data?.message || 'Erreur lors de la jonction au groupe',
        };
    }
};

export const createCommunityGroup = async (payload) => {
    try {
        const response = await axiosInstance.post('/groups', payload);
        return { success: true, data: response.data.data };
    } catch (error) {
        console.error('Error creating group:', error);
        return {
            success: false,
            error: error.response?.data?.message || 'Erreur lors de la création du groupe',
        };
    }
};

export const toggleLikePost = async (postId) => {
    try {
        const response = await axiosInstance.put(`/post/${postId}/like`);
        return { success: true, data: response.data.data };
    } catch (error) {
        console.error('Error toggling like:', error);
        return {
            success: false,
            error:
                error.response?.data?.message ||
                'Erreur lors de la mise à jour du like',
        };
    }
};

export const fetchGroupPosts = async (groupId) => {
    try {
        const response = await axiosInstance.get('/posts', {
            params: { groupId },
        });
        return { success: true, data: response.data.data };
    } catch (error) {
        console.error('Error fetching group posts:', error);
        return {
            success: false,
            error:
                error.response?.data?.message ||
                'Erreur lors de la récupération des posts du groupe',
        };
    }
};

