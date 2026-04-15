import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const chatClient = axios.create({
  baseURL: `${API_BASE_URL}/chat`,
});

chatClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const fetchConversations = async () => {
  const { data } = await chatClient.get('/conversations');
  return data;
};

export const fetchHistory = async (userId) => {
  if (!userId) return [];
  const { data } = await chatClient.get(`/history/${userId}`);
  return data;
};

