<template>
  <div :class="{ 'modal-overlay': isModal }">
    <div :class="{'modal-container': isModal, 'p-8': !isModal}" class="max-w-xl mx-auto bg-white rounded-xl shadow-2xl">
      
      <header class="flex justify-between items-center mb-6 border-b pb-3">
        <h2 class="text-3xl font-bold text-gray-800">
          {{ isEditing ? 'Editar Tarea' : 'Crear Nueva Tarea' }}
        </h2>
        <button v-if="isModal" @click="emit('close')" class="text-gray-400 hover:text-gray-600 text-2xl font-light">
          &times;
        </button>
      </header>

      <form @submit.prevent="saveTask">
        
        <!-- Título de la Tarea -->
        <div class="mb-5">
          <label for="title" class="block text-sm font-medium text-gray-700">Título de la Tarea</label>
          <input 
            type="text" 
            id="title" 
            v-model="form.title" 
            
            class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3 focus:ring-indigo-500 focus:border-indigo-500"
          >
          <!-- NOTA: Se eliminaron el atributo 'required' y los mensajes de error locales. -->
        </div>

        <!-- Descripción -->
        <div class="mb-5">
          <label for="description" class="block text-sm font-medium text-gray-700">Descripción</label>
          <textarea 
            id="description" 
            v-model="form.description" 
            rows="3" 
            class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3 focus:ring-indigo-500 focus:border-indigo-500"
          ></textarea>
           <!-- NOTA: Se eliminaron los mensajes de error locales. -->
        </div>
        
        <!-- Asignar a Desarrollador -->
        <div class="mb-5">
            <label for="assignee" class="block text-sm font-medium text-gray-700">Asignar a Desarrollador</label>
            <select 
                id="assignee" 
                v-model="form.user_assignee_id" 
                
                class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3 focus:ring-indigo-500 focus:border-indigo-500"
            >
                <!-- Aunque el 'required' se quitó, el valor 'null' en la opción disabled ayuda a iniciar sin selección -->
                <option :value="null" disabled>-- Selecciona un Desarrollador --</option> 
                <option v-for="dev in developers" :key="dev.id" :value="dev.id">
                    {{ dev.name }}
                </option>
            </select>
            <!-- NOTA: Se eliminaron el atributo 'required' y los mensajes de error locales. -->
        </div>

        <div class="flex justify-end space-x-3 mt-8">
          <button 
            type="button" 
            v-if="isModal" 
            @click="emit('close')" 
            class="py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancelar
          </button>
          <button 
            type="submit" 
            :disabled="isLoading || developers.length === 0"
            class="py-2 px-6 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 disabled:opacity-50 transition"
          >
            {{ isLoading ? 'Guardando...' : (isEditing ? 'Actualizar Tarea' : 'Crear Tarea') }}
          </button>
        </div>
        
        <!-- El error general se mantiene para errores de red o servidor no-422 -->
        <p v-if="generalError" class="text-red-500 text-sm mt-4 text-center">
            **Error General:** {{ generalError }}
        </p>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
// Importa tus servicios y Pinia
import ApiService from '@/services/ApiService';
import { useNotificationStore } from '@/stores/notificationStore'; 

const props = defineProps({
  projectId: {
    type: [String, Number],
    required: true,
  },
  taskData: {
    type: Object,
    default: null, // Si es nulo, es una tarea nueva
  },
  isModal: {
    type: Boolean,
    default: true,
  }
});

const emit = defineEmits(['close', 'saved']);

const isEditing = computed(() => !!props.taskData);

// Inicializar la tienda de notificaciones
const notificationStore = useNotificationStore();

const initialForm = {
    project_id: props.projectId,
    title: props.taskData?.title || '',
    description: props.taskData?.description || '',
    user_assignee_id: props.taskData?.user_assignee_id || null, // ID del desarrollador asignado
};

const form = ref({ ...initialForm });
const errors = ref({}); 
const isLoading = ref(false);
const generalError = ref(null);
const developers = ref([]);

// --- Funciones de Datos ---

const fetchDevelopers = async () => {
    try {
        const response = await ApiService.get('/users/developers'); 
        developers.value = response.data;
        
    } catch (error) {
        console.error("Error al obtener la lista de desarrolladores:", error);
        notificationStore.showNotification('No se pudo cargar la lista de desarrolladores. Revisa tu conexión de red.', 'error');
        generalError.value = 'No se pudo cargar la lista de desarrolladores.';
    }
};

const saveTask = async () => {
    isLoading.value = true;
    errors.value = {}; // Limpiamos errores internos
    generalError.value = null;

    try {
        if (isEditing.value) {
            await ApiService.put(`/tasks/${props.taskData.id}`, form.value);
            notificationStore.showNotification('Tarea actualizada con éxito.', 'success');
        } else {
            await ApiService.post('/tasks', form.value);
            notificationStore.showNotification('Tarea creada y asignada con éxito.', 'success');
        }
        
        emit('saved'); // Notifica a la vista padre para que cierre el modal y recargue el proyecto

    } catch (err) {
        if (err.response && err.response.status === 422) {
            // **CAPTURA Y NOTIFICACIÓN ÚNICA (Requisito del usuario)**
            errors.value = err.response.data.errors;
            
            // Creamos un mensaje único y detallado para la notificación
            let validationMessage = 'Por favor, corrige los siguientes problemas:';
            
            // Iteramos sobre los errores de validación de Laravel
            const errorKeys = Object.keys(errors.value);
            if (errorKeys.length > 0) {
                // Solo mostramos el primer mensaje de cada campo en la notificación global
                errorKeys.forEach(key => {
                    const fieldName = key.replace(/_/g, ' '); // Convierte 'user_assignee_id' a 'user assignee id'
                    const errorMessage = errors.value[key][0]; // Tomamos el primer mensaje de error
                    validationMessage += `\n- El campo "${fieldName}" es inválido. (${errorMessage})`;
                });
            } else {
                 validationMessage = 'Se ha producido un error de validación desconocido.';
            }

            // Muestra la notificación global con todos los errores
            notificationStore.showNotification(validationMessage, 'error');

        } else if (err.response) {
            const errorMessage = err.response.data.message || 'Error desconocido al guardar la tarea.';
            generalError.value = `Hubo un error en el servidor: ${errorMessage}`;
            notificationStore.showNotification(generalError.value, 'error');
        } else {
            const errorMessage = 'Error de conexión. Asegúrate de estar conectado a Internet.';
            generalError.value = errorMessage;
            notificationStore.showNotification(errorMessage, 'error');
        }
    } finally {
        isLoading.value = false;
    }
};

onMounted(() => {
    fetchDevelopers();
});
</script>

<style scoped>
/* Estilos para el modal (copiados de ProjectForm.vue) */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-container {
  background: white;
  border-radius: 0.75rem; 
  padding: 2rem; 
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
  max-width: 90%;
  width: 500px;
}
</style>
