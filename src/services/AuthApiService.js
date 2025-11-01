import axios from 'axios';

// 1. Obtener la URL raíz del backend desde la variable de entorno
//    y construir la URL completa para el servicio de autenticación.
const BACKEND_ROOT_URL = import.meta.env.VITE_BACKEND_BASE_URL || 'http://localhost:80'; 
const AUTH_BASE_URL = `${BACKEND_ROOT_URL}/api/v1/auth`; 

// Cambiamos el nombre de 'authApi' a 'AuthApiService'
const AuthApiService = axios.create({
  baseURL: AUTH_BASE_URL, // Usa la URL generada a partir de la variable de entorno
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
  },
});

/**
 * Interceptor para incluir el token de acceso en las peticiones.
 */
AuthApiService.interceptors.request.use(config => {
  const token = localStorage.getItem('access_token');

  if (token) {
    // Aquí se asume que el token es un token de tipo "access_token" (ej. JWT o similar).
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, error => {
  return Promise.reject(error);
});

// Exportamos el nuevo nombre
export default AuthApiService;