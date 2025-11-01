<template>
  <div :class="{ 'modal-overlay': isModal }">
    <div :class="{'modal-container': isModal, 'p-8': !isModal}" class="max-w-3xl mx-auto bg-white rounded-xl shadow-2xl">
      
      <header class="flex justify-between items-center mb-6 border-b pb-3">
        <h2 class="text-3xl font-bold text-gray-800">
          {{ isEditing ? 'Editar Proyecto' : 'Crear Nuevo Proyecto' }}
        </h2>
        <button v-if="isModal" @click="emit('close')" class="text-gray-400 hover:text-gray-600 text-2xl font-light">
          &times;
        </button>
      </header>

      <div v-if="loadingProject" class="text-center py-10">
          <p class="text-xl text-indigo-600">Cargando datos del proyecto...</p>
      </div>
      
      <form v-else @submit.prevent="saveProject">
        <!-- Nombre del Proyecto -->
        <div class="mb-5">
          <label for="name" class="block text-sm font-medium text-gray-700">Nombre del Proyecto</label>
          <input 
            type="text" 
            id="name" 
            v-model="form.name" 
            class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3 focus:ring-indigo-500 focus:border-indigo-500"
          >
        </div>

        <!-- Descripción -->
        <div class="mb-5">
          <label for="description" class="block text-sm font-medium text-gray-700">Descripción</label>
          <textarea 
            id="description" 
            v-model="form.description" 
            rows="4" 
            class="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3 focus:ring-indigo-500 focus:border-indigo-500"
          ></textarea>
        </div>
        
        <!-- Progreso (Solo en edición) -->
        <!-- Se muestra solo si isEditing es true -->
        <div class="mb-8 p-4 bg-gray-50 rounded-lg" v-if="isEditing">
          <label class="block text-sm font-medium text-gray-700">Progreso Actual</label>
          <p class="text-lg font-semibold text-indigo-600 mt-1">{{ form.progress_percentage }}%</p>
          <p class="text-xs text-gray-500 mt-1">El progreso se calcula automáticamente con el estado de las tareas.</p>
        </div>

        <!-- Botones -->
        <div class="flex justify-end space-x-3">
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
            :disabled="isLoading"
            class="py-2 px-6 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 transition"
          >
            {{ isLoading ? 'Guardando...' : (isEditing ? 'Actualizar Proyecto' : 'Crear Proyecto') }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import ApiService from '@/services/ApiService';
import { useRouter } from 'vue-router'; 
import { useNotificationStore } from '@/stores/notificationStore'; 

const props = defineProps({
  // Se espera que 'id' venga del router si estamos en modo edición (/projects/:id/edit)
  id: {
    type: [String, Number],
    default: null, 
  },
  isModal: {
    type: Boolean,
    default: false, 
  }
});

const emit = defineEmits(['close', 'saved']);

const router = useRouter();
const notificationStore = useNotificationStore(); 

// 🔑 Lógica para inferir la acción: True si la prop 'id' tiene un valor.
const isEditing = computed(() => !!props.id);

// Datos del formulario inicial
const form = ref({
    name: '',
    description: '',
    progress_percentage: 0,
});

const isLoading = ref(false);
const loadingProject = ref(false); // Estado para la carga inicial de datos

// Estado para manejar errores (se mantiene para la lógica)
const errors = ref({}); 
const generalError = ref(null); 

/**
 * Función para cargar los datos del proyecto si estamos editando
 */
const fetchProjectData = async () => {
    if (!props.id) return;

    loadingProject.value = true;
    try {
        const response = await ApiService.get(`/projects/${props.id}`);
        const projectData = response.data;
        
        // Rellenar el formulario con los datos cargados
        form.value.name = projectData.name;
        form.value.description = projectData.description;
        form.value.progress_percentage = projectData.progress_percentage;

    } catch (err) {
        console.error("Error al cargar el proyecto:", err);
        notificationStore.showNotification('Error al cargar los datos del proyecto.', 'error'); 
        // Si falla la carga, redirigimos o cerramos el modal
        if (!props.isModal) {
            router.push({ name: 'dashboardAdmin' }); 
        } else {
            emit('close');
        }
    } finally {
        loadingProject.value = false;
    }
}


const saveProject = async () => {
    isLoading.value = true;
    errors.value = {};
    generalError.value = null; 

    try {
        let response;
        if (isEditing.value) {
            // Edición: Hacemos PUT con el props.id
            response = await ApiService.put(`/projects/${props.id}`, form.value);
            notificationStore.showNotification('Proyecto actualizado con éxito.', 'success'); 
        } else {
            // Creación: Hacemos POST
            response = await ApiService.post('/projects', form.value);
            notificationStore.showNotification('Proyecto creado con éxito.', 'success'); 
        }
        
        emit('saved');

        if (!props.isModal) {
            // Navegamos al detalle del proyecto recién creado/actualizado
            // 🚨 CAMBIO CLAVE: Acceder a response.data.project.id para la creación
            const projectId = isEditing.value 
                ? props.id 
                : response.data.project.id; 
                
            router.push({ name: 'project-detail', params: { id: projectId } });
        }

    } catch (err) {
        // Lógica de manejo de errores
        if (err.response && err.response.status === 422) {
            errors.value = err.response.data.errors;
            
            let validationMessage = 'Por favor, corrige los siguientes campos:';
            const errorKeys = Object.keys(errors.value);
            
            errorKeys.forEach(key => {
                const fieldName = key; 
                const errorMessage = errors.value[key][0]; 
                validationMessage += `\n- ${fieldName}: ${errorMessage}`;
            });

            notificationStore.showNotification(validationMessage, 'error');

        } else if (err.response) {
            const errorMessage = err.response.data.message || 'Error desconocido al guardar el proyecto.';
            generalError.value = `Error ${err.response.status}: ${errorMessage}`;
            notificationStore.showNotification(generalError.value, 'error'); 
        } else {
            const errorMessage = 'Error de conexión o de red. Verifica tu conexión.';
            generalError.value = errorMessage;
            // Es bueno loguear el error completo aquí para depuración
            console.error("Error de conexión durante la solicitud:", err);
            notificationStore.showNotification(errorMessage, 'error'); 
        }
    } finally {
        isLoading.value = false;
    }
};

onMounted(() => {
    // Si estamos editando, cargamos los datos
    if (isEditing.value) {
        fetchProjectData();
    }
});
</script>

<style scoped>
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
  border-radius: 0.75rem; /* rounded-xl */
  padding: 2rem; /* p-8 */
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
  max-width: 90%;
  width: 700px;
}
</style>
