// src/api/ApiService.js

import axios from 'axios';
import { useAuthStore } from '@/stores/authStore';
import router from '@/router'; 

// 1. Obtener la URL base desde la variable de entorno y concatenar la ruta de la API.
//    Usamos un valor de fallback (http://localhost:80) si la variable no está definida.
const BACKEND_ROOT_URL = import.meta.env.VITE_BACKEND_BASE_URL || 'http://localhost:80'; 
const API_BASE_URL = `${BACKEND_ROOT_URL}/api/v1`; 

const ApiService = axios.create({
  baseURL: API_BASE_URL, // Usamos la URL base generada
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
  },
});

// 2. Interceptor de Solicitud (para adjuntar el token de Sanctum)
ApiService.interceptors.request.use(config => {
  const authStore = useAuthStore();
  
  // Usamos el getter sanctumToken del store
  if (authStore.sanctumToken) {
    config.headers.Authorization = `Bearer ${authStore.sanctumToken}`;
  }
  
  return config;
}, error => {
  return Promise.reject(error);
});

// 3. Interceptor de Respuesta (Manejo de 401/403)
ApiService.interceptors.response.use(
  response => response,
  error => {
    // Si la respuesta es 401 (No autorizado) o 403 (Prohibido)
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      const authStore = useAuthStore();
      
      // Si el problema es 401 (token expirado/inválido), forzar el logout
      if (error.response.status === 401) {
          console.error("Token no válido o expirado. Redirigiendo a login.");
          authStore.logout(); 
          // Redirigir si el usuario no está ya en la página de login
          if (router.currentRoute.value.name !== 'login') {
            router.push({ name: 'login' });
          }
      }
      // Para 403 (Permiso denegado), no hacemos logout, simplemente rechazamos la promesa.
    }
    return Promise.reject(error);
  }
);

// Exportamos la instancia renombrada
export default ApiService;