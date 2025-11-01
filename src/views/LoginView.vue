<template>
  <div class="max-w-md mx-auto mt-10 p-8 bg-white shadow-2xl rounded-xl border-t-4 border-indigo-500/80">
    <h2 class="text-3xl font-extrabold text-gray-900 mb-8 text-center">
      Iniciar Sesión
    </h2>
    
    <!-- Se ha eliminado el div local que mostraba authStore.error -->

    <form @submit.prevent="handleLogin">
      <div class="mb-5">
        <label for="email" class="block text-sm font-medium text-gray-700 mb-2">Correo Electrónico</label>
        <input 
          id="email" 
          type="email" 
          v-model="form.email" 
          
          placeholder="tu.correo@ejemplo.com"
          class="w-full px-4 py-2.5 border border-gray-300 rounded-lg transition duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm"
        />
      </div>
      
      <div class="mb-7">
        <label for="password" class="block text-sm font-medium text-gray-700 mb-2">Contraseña</label>
        <input 
          id="password" 
          type="password" 
          v-model="form.password" 
          
          placeholder="********"
          class="w-full px-4 py-2.5 border border-gray-300 rounded-lg transition duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm"
        />
      </div>
      
      <button 
        type="submit" 
        :disabled="authStore.loading"
        class="w-full py-3 px-4 rounded-lg shadow-lg text-base font-semibold text-white bg-indigo-600 
               hover:bg-indigo-700 hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-indigo-500 
               focus:ring-offset-2 focus:ring-offset-white transition duration-300 ease-in-out 
               disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.005]"
      >
        <span v-if="authStore.loading">Cargando...</span>
        <span v-else>Entrar</span>
      </button>
    </form>
    
    <p class="mt-6 text-center text-sm text-gray-600">
      ¿No tienes cuenta? 
      <router-link to="/register" class="text-indigo-600 hover:text-indigo-800 font-semibold transition duration-150">
        Regístrate aquí
      </router-link>
    </p>
  </div>
</template>

<script setup>
import { reactive } from 'vue';
import { useAuthStore } from '@/stores/authStore';
import { useRouter } from 'vue-router';
import { useNotificationStore } from '@/stores/notificationStore'; // 1. Importar

const authStore = useAuthStore();
const router = useRouter();
const notificationStore = useNotificationStore(); // 2. Inicializar

// Estado del formulario
const form = reactive({
  email: '',
  password: '',
});

/**
 * Función que maneja el envío del formulario de login.
 */
async function handleLogin() {
  // Validación manual de campos vacíos
  if (!form.email || !form.password) {
    notificationStore.showNotification('El correo electrónico y la contraseña son obligatorios.', 'error');
    return; // Detiene la ejecución si faltan campos
  }

  // Limpia el error local del store antes de la petición
  authStore.error = null; 
  
  try {
    // Llama a la acción del store. Se asume que esto lanza un error en caso de fallo.
    await authStore.login(form);
    
    // 3. Notificación de éxito
    notificationStore.showNotification('¡Inicio de sesión exitoso!', 'success');
    
    // Redirige al dashboard o a la ruta principal al ser exitoso
    router.push('/'); 
    
  } catch (error) {
    // 4. Muestra el error a través de la notificación global
    // El error es establecido en authStore.error por la acción 'login'.
    const errorMessage = authStore.error || 'Error desconocido al iniciar sesión. Inténtalo de nuevo.';
    notificationStore.showNotification(errorMessage, 'error');
    
    console.error('Fallo en el inicio de sesión', error);
  }
}
</script>

<style scoped>
/* No se necesitan estilos CSS adicionales, todo se maneja con Tailwind. */
</style>
