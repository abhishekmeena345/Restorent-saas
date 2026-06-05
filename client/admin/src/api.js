import axios from 'axios';

// Backend ka URL
const API = axios.create({
  baseURL: 'https://restorent-saas.onrender.com/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Har request ke saath token bhejo (agar hai)
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default API;