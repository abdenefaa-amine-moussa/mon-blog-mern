import axios from 'axios';
import { store } from '../redux/store';
import { logout } from '../redux/authSlice';

// URL d'API dynamique : VITE_API_URL en production (Vercel), localhost en developpement
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
});

api.interceptors.request.use((config) => {
  const token = store.getState().auth.token || localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Deconnexion automatique si le jeton expire (401 alors qu'une session existait)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && store.getState().auth.token) {
      store.dispatch(logout());
      if (window.location.pathname !== '/login') window.location.assign('/login');
    }
    return Promise.reject(error);
  }
);

export default api;
