<template>
  <!-- Overlay de Modal -->
  <div class="fixed inset-0 bg-transparent overflow-y-auto h-full w-full z-50" @click.self="$emit('close')">
    <div class="relative top-20 mx-auto p-5 border w-full max-w-md shadow-lg rounded-xl bg-white">
      
      <!-- Encabezado -->
      <div class="flex justify-between items-center pb-3 border-b border-indigo-100">
        <h3 class="text-2xl font-bold text-indigo-700">{{ isEditing ? 'Editar Usuario' : 'Crear Nuevo Usuario' }}</h3>
        <button @click="$emit('close')" class="text-gray-400 hover:text-gray-600 transition p-1 rounded-full hover:bg-gray-100" aria-label="Cerrar modal">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <!-- Formulario -->
      <form @submit.prevent="handleSubmit" class="mt-6 space-y-5">
        
        <!-- Nombre -->
        <div>
          <label for="name" class="block text-sm font-semibold text-gray-700">Nombre</label>
          <input type="text" id="name" v-model="formData.name" class="mt-1 block w-full border border-gray-300 rounded-lg shadow-sm p-3 focus:ring-indigo-500 focus:border-indigo-500 transition duration-150">
        </div>

        <!-- Email -->
        <div>
          <label for="email" class="block text-sm font-semibold text-gray-700">Email</label>
          <input 
            type="email" 
            id="email" 
            v-model="formData.email" 
            :disabled="isEditing" 
            class="mt-1 block w-full border border-gray-300 rounded-lg shadow-sm p-3 disabled:bg-gray-50 disabled:text-gray-500 focus:ring-indigo-500 focus:border-indigo-500 transition duration-150"
            :class="{ 'bg-gray-100 cursor-not-allowed': isEditing }"
          >
          <p v-if="isEditing" class="text-xs text-indigo-500 mt-1">El email no es editable.</p>
        </div>
        
        <!-- Contraseña -->
        <div>
          <label for="password" class="block text-sm font-semibold text-gray-700">{{ isEditing ? 'Nueva Contraseña (Opcional)' : 'Contraseña' }}</label>
          <input type="password" id="password" v-model="formData.password" class="mt-1 block w-full border border-gray-300 rounded-lg shadow-sm p-3 focus:ring-indigo-500 focus:border-indigo-500 transition duration-150">
          <p v-if="isEditing" class="text-xs text-gray-500 mt-1">Dejar en blanco para mantener la contraseña actual.</p>
        </div>

        <!-- Confirmación de Contraseña -->
        <div v-if="!isEditing || formData.password.length > 0">
          <label for="password_confirmation" class="block text-sm font-semibold text-gray-700">Confirmar Contraseña</label>
          <input type="password" id="password_confirmation" v-model="formData.password_confirmation" class="mt-1 block w-full border border-gray-300 rounded-lg shadow-sm p-3 focus:ring-indigo-500 focus:border-indigo-500 transition duration-150">
        </div>

        <!-- Rol -->
        <div>
          <label for="role" class="block text-sm font-semibold text-gray-700">Rol</label>
          <select id="role" v-model="formData.role" class="mt-1 block w-full border border-gray-300 rounded-lg shadow-sm p-3 focus:ring-indigo-500 focus:border-indigo-500 transition duration-150">
            <option value="administrador">Administrador</option>
            <option value="desarrollador">Desarrollador</option>
          </select>
        </div>

        <!-- Botones de Acción -->
        <div class="flex justify-end space-x-3 pt-4 border-t border-gray-100">
          <button 
            type="button" 
            @click="$emit('close')" 
            class="px-5 py-2.5 text-sm font-medium text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition duration-150"
            :disabled="userStore.loading"
          >
            Cancelar
          </button>
          <!-- Botón de Envío con Estilos Mejorados -->
          <button 
            type="submit" 
            :disabled="userStore.loading"
            class="px-5 py-2.5 text-sm font-medium text-white bg-indigo-600 rounded-lg shadow-lg hover:bg-indigo-700 transition duration-300 ease-in-out transform hover:scale-105 disabled:opacity-50 disabled:scale-100 disabled:cursor-not-allowed flex items-center justify-center"
          >
            <svg v-if="userStore.loading" class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            {{ isEditing ? 'Guardar Cambios' : 'Crear Usuario' }}
          </button>
        </div>
      </form>

    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue';
import { useUserStore } from '@/stores/userStore'; 
import { useNotificationStore } from '@/stores/notificationStore'; 

const props = defineProps({
  editingUser: {
    type: Object,
    default: null, 
  },
});

const emit = defineEmits(['close']);
const userStore = useUserStore();
const notificationsStore = useNotificationStore(); 

const isEditing = computed(() => !!props.editingUser);
const errorMessage = ref(null);

// Inicializar formData 
const formData = reactive({
  name: props.editingUser ? props.editingUser.name : '',
  email: props.editingUser ? props.editingUser.email : '',
  password: '',
  password_confirmation: '', 
  role: props.editingUser ? props.editingUser.role : 'desarrollador',
});

/**
 * Procesa los errores de validación del backend, los compila en un solo mensaje HTML
 * y llama a showNotification una sola vez.
 * @param {Object} apiErrors El objeto de errores del backend (e.g., e.response.data.errors)
 * @param {string} defaultMessage Mensaje de error general.
 */
const handleValidationErrors = (apiErrors, defaultMessage) => {
    let detailedErrorList = '';
    
    // Compilar todos los errores detallados en una lista HTML
    for (const key in apiErrors) {
        apiErrors[key].forEach(errorMsg => {
            detailedErrorList += `<li>Campo **${key.toUpperCase()}**: ${errorMsg}</li>`; 
        });
    }

    const headerMessage = '¡Hay errores en el formulario! Por favor, corrige los siguientes campos:';
    
    const fullMessage = `<p class="font-bold mb-2">${headerMessage}</p><ul class="list-disc list-inside space-y-1">${detailedErrorList}</ul>`;

    // Llamar a showNotification una sola vez con el mensaje completo
    notificationsStore.showNotification(
        fullMessage, 
        'error', 
        10000 
    );
}


/**
 * Maneja el envío del formulario, llamando a la acción de Pinia Store apropiada.
 */
const handleSubmit = async () => {
  errorMessage.value = null;
  
  // 1. Construir el objeto de datos a enviar
  let dataToSend = {
    name: formData.name,
    email: formData.email,
    role: formData.role,
  };

  // 2. Añadir la contraseña y confirmación SOLO si se ha introducido un valor
  if (formData.password.length > 0) {
    dataToSend.password = formData.password;
    // La confirmación SIEMPRE se envía si se ha introducido una contraseña, 
    // independientemente de si es Creación o Edición.
    dataToSend.password_confirmation = formData.password_confirmation;
  } 
  
  try {
    let successMessage;

    if (isEditing.value) {
      // Modo Edición
      await userStore.updateUser(props.editingUser.id, dataToSend);
      successMessage = `Usuario **${formData.name}** actualizado correctamente.`;
    } else {
      // Modo Creación
      await userStore.createUser(dataToSend);
      successMessage = `Usuario **${formData.name}** creado y registrado con éxito.`;
    }
    
    // 3. Notificación de éxito
    notificationsStore.showNotification(successMessage, 'success', 5000);
    
    // 4. Cerrar el modal al finalizar con éxito
    emit('close');
  } catch (e) {
    // 5. Manejar errores
    if (e.response && e.response.status === 422 && e.response.data.errors) {
        // Manejo específico para errores de validación (Status 422)
        const apiData = e.response.data;
        handleValidationErrors(apiData.errors, apiData.message);
        
    } else {
        // Manejo para otros errores (400, 500, etc.)
        let message = 'Ocurrió un error al procesar la solicitud.';
        if (e.response && e.response.data && e.response.data.message) {
            message = e.response.data.message;
        } else if (userStore.error) {
            message = userStore.error;
        }

        notificationsStore.showNotification(`Error: No se pudo guardar el usuario: ${message}`, 'error', 8000);
    }
    
    console.error('Submission error:', e);
  }
};
</script>
<style scoped>
/* Estilos Tailwind se manejan en las clases */
/* El componente es un modal que se superpone a todo */
</style>
