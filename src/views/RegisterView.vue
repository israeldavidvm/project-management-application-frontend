<template>
  <div class="max-w-md mx-auto mt-10 p-8 bg-white shadow-2xl rounded-xl border-t-4 border-green-500/80">
    <h2 class="text-3xl font-extrabold text-gray-900 mb-8 text-center">
      Registro de Usuario
    </h2>
    
    <!-- Se han eliminado los bloques v-if para errorMessage y successMessage -->

    <form @submit.prevent="handleRegister">
      
      <div class="mb-5">
        <label for="name" class="block text-sm font-medium text-gray-700 mb-2">Nombre Completo</label>
        <input 
          id="name" 
          type="text" 
          v-model="form.name" 
          placeholder="Ej: Juan Pérez"
          class="w-full px-4 py-2.5 border border-gray-300 rounded-lg transition duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 shadow-sm"
        />
        <!-- Se ha eliminado la visualización de errores por campo (validationErrors.name) -->
      </div>

      <div class="mb-5">
        <label for="email" class="block text-sm font-medium text-gray-700 mb-2">Correo Electrónico</label>
        <input 
          id="email" 
          type="email" 
          v-model="form.email" 
          placeholder="tu.correo@ejemplo.com"
          class="w-full px-4 py-2.5 border border-gray-300 rounded-lg transition duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 shadow-sm"
        />
        <!-- Se ha eliminado la visualización de errores por campo (validationErrors.email) -->
      </div>
      
      <div class="mb-7">
        <label for="password" class="block text-sm font-medium text-gray-700 mb-2">Contraseña</label>
        <input 
          id="password" 
          type="password" 
          v-model="form.password" 
          placeholder="********"
          class="w-full px-4 py-2.5 border border-gray-300 rounded-lg transition duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 shadow-sm"
        />
        <!-- Se ha eliminado la visualización de errores por campo (validationErrors.password) -->
      </div>
      
      <button 
        type="submit" 
        :disabled="authStore.loading"
        class="w-full py-3 px-4 rounded-lg shadow-lg text-base font-semibold text-white bg-green-600 
               hover:bg-green-700 hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-green-500 
               focus:ring-offset-2 focus:ring-offset-white transition duration-300 ease-in-out 
               disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.005]"
      >
        <span v-if="authStore.loading">Registrando...</span>
        <span v-else>Registrar Cuenta</span>
      </button>
    </form>
    
    <p class="mt-6 text-center text-sm text-gray-600">
      ¿Ya tienes una cuenta? 
      <router-link to="/login" class="text-indigo-600 hover:text-indigo-800 font-semibold transition duration-150">
        Inicia Sesión
      </router-link>
    </p>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { useAuthStore } from '@/stores/authStore';
import { useNotificationStore } from '@/stores/notificationStore'; // Importar store de notificaciones

const authStore = useAuthStore();
const notificationStore = useNotificationStore(); // Inicializar store

// Estado del formulario
const form = reactive({
  name: '',
  email: '',
  password: '',
});

// Se eliminan los 'ref' locales para los mensajes (errorMessage, successMessage, validationErrors)


/**
 * Función que maneja el envío del formulario de registro.
 */
async function handleRegister() {
  
  // 1. Validación manual de campos vacíos (reemplaza 'required' del template)
  if (!form.name || !form.email || !form.password) {
    notificationStore.showNotification('Todos los campos (Nombre, Correo y Contraseña) son obligatorios.', 'error');
    return;
  }
  
  try {
    await authStore.register(form);
    
    // 2. Notificación de éxito
    notificationStore.showNotification('¡Usuario registrado con éxito! Ahora puedes iniciar sesión.', 'success');
    
    // Limpiar el formulario
    form.name = '';
    form.email = '';
    form.password = '';
    
  } catch (error) {
    let errorMessage = 'Ocurrió un error al intentar registrar el usuario.';

    if (error.response) {
        if (error.response.status === 422) {
            // Errores de validación de Laravel: Concatenar todos los errores en un solo mensaje
            const errors = error.response.data.errors;
            let validationMessages = 'Error de validación: ';
            // Iterar sobre los errores de validación para mostrarlos de forma concisa
            for (const key in errors) {
                validationMessages += `${errors[key][0]} `;
            }
            errorMessage = validationMessages.trim();
        } else {
            // Otros errores del servidor
            errorMessage = error.response.data.message || `Error del servidor (${error.response.status}).`;
        }
    }

    // 3. Muestra el error a través de la notificación global
    notificationStore.showNotification(errorMessage, 'error', 6000); // 6 segundos para errores largos

    console.error('Fallo en el registro', error);
  }
}
</script>
