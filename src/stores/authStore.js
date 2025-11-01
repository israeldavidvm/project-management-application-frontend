// src/stores/authStore.js

import { defineStore } from 'pinia';
import AuthApiService from '@/services/AuthApiService';
import { ref, computed } from 'vue';

export const useAuthStore = defineStore('auth', () => {
  // Estado reactivo (Ref)
  const user = ref(JSON.parse(localStorage.getItem('user_data') || 'null'));
  const accessToken = ref(localStorage.getItem('access_token') || null);
  const loading = ref(false);
  const error = ref(null);

  // Getters (Computed)
  const isAuthenticated = computed(() => !!accessToken.value);
  const userName = computed(() => user.value ? user.value.name : 'Invitado');
  
  // CLAVE: Exponer el token para el servicio Axios principal
  const sanctumToken = computed(() => accessToken.value); 
  
  // CLAVE: Obtener el rol del usuario para la lógica de acceso
  const userRole = computed(() => user.value ? user.value.role : null); 

  // Acciones (Functions)
  
  /**
   * Acción de Registro. Llama al endpoint /register
   * @param {Object} credentials - { name, email, password }
   */
  async function register(credentials) {
    loading.value = true;
    error.value = null;
    try {
      const response = await AuthApiService.post('/register', credentials); 
      loading.value = false;
      return response.data;
    } catch (err) {
      loading.value = false;
      error.value = err.response?.data?.message || 'Error de registro.';
      throw err; 
    }
  }

  /**
   * Acción de Inicio de Sesión. Llama al endpoint /login
   * @param {Object} credentials - { email, password }
   */
  async function login(credentials) {
    loading.value = true;
    error.value = null;
    try {
      const response = await AuthApiService.post('/login', credentials); 
      const data = response.data;
      
      // Almacena el token y los datos del usuario en el estado
      accessToken.value = data.access_token;
      user.value = data.userData;

      // Persiste los datos en localStorage
      localStorage.setItem('access_token', data.access_token);
      localStorage.setItem('user_data', JSON.stringify(data.userData));

      loading.value = false;
      return data;
    } catch (err) {
      loading.value = false;
      error.value = err.response?.data?.message || 'Credenciales inválidas o error de red.';
      throw err;
    }
  }

  /**
   * Acción de Cerrar Sesión. Llama al endpoint /logout
   */
  async function logout() {
    loading.value = true;
    try {
      await AuthApiService.post('/logout'); 

      // Limpia el estado y el localStorage
      user.value = null;
      accessToken.value = null;
      localStorage.removeItem('access_token');
      localStorage.removeItem('user_data');

      loading.value = false;
    } catch (err) {
      // Forzamos el logout local incluso si falla el backend
      user.value = null;
      accessToken.value = null;
      localStorage.removeItem('access_token');
      localStorage.removeItem('user_data');
      loading.value = false;
      console.error('Error al cerrar sesión en el backend:', err);
    }
  }
  
  /**
   * Obtiene los datos del usuario autenticado (para recarga de página).
   */
  async function fetchMe() {
    if (!accessToken.value) return; 
    loading.value = true;
    try {
      // CLAVE: Llamada al endpoint /me para refrescar datos
      const response = await AuthApiService.post('/me'); 
      user.value = response.data.userData;
      localStorage.setItem('user_data', JSON.stringify(response.data.userData));
    } catch (err) {
      // Si falla la verificación del token, fuerza el logout
      console.error('Token inválido. Forzando logout.', err);
      logout();
    } finally {
      loading.value = false;
    }
  }

  return {
    user,
    accessToken,
    isAuthenticated,
    userName,
    sanctumToken, // CLAVE: Nuevo getter
    userRole,     // CLAVE: Nuevo getter
    loading,
    error,
    login,
    logout,
    register,
    fetchMe,
  };
});