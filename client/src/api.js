import axios from 'axios';

const api = axios.create({
    baseURL: '/api', // Vite proxy will handle this
});

export default api;
