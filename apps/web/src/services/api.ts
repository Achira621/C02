import axios from 'axios';


const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

const client = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Interceptor for Auth Token
client.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const api = {
    // Auth
    login: async (credentials: any) => {
        const res = await client.post('/auth/login', credentials);
        return res.data.data;
    },
    register: async (data: any) => {
        const res = await client.post('/auth/register', data);
        return res.data.data;
    },
    getMe: async () => {
        const res = await client.get('/users/me');
        return res.data.data;
    },

    // Projects
    getProjects: async (_role?: string) => {
        // In a real app, role might determine the endpoint or filter
        // For now returning all projects
        const res = await client.get('/projects');
        return res.data.data || [];
    },
    submitProject: async (data: any) => {
        const res = await client.post('/projects', data);
        return res.data.data;
    },

    // Marketplace
    getListings: async () => {
        const res = await client.get('/marketplace/listings');
        return res.data.data || [];
    },
    buyCredit: async (listingId: string, amount: number) => {
        const res = await client.post('/marketplace/buy', { listingId, amount });
        return res.data.data;
    }
};
