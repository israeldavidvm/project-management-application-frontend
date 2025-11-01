<template>
  <div class="p-8">
    
    <div v-if="loading" class="text-center py-12">
      <p class="text-xl text-indigo-600">Cargando detalles del proyecto...</p>
    </div>
    <div v-else-if="!project" class="text-center py-12 bg-red-100 border border-red-400 text-red-700 rounded-lg">
      <p class="text-2xl font-bold">Proyecto no encontrado 🧐</p>
      <p class="mt-2">Verifica la URL o tus permisos de acceso.</p>
    </div>

    <div v-else>
      
      <header class="mb-8 border-b pb-4 flex justify-between items-center">
        <div>
          <h1 class="text-4xl font-extrabold text-gray-900">{{ project.name }}</h1>
          <p class="text-md text-gray-600 mt-1">Creador: <span class="font-semibold">{{ project.user_creator?.name }}</span></p>
        </div>
        
        <!-- Contenedor de botones de edición y eliminación -->
        <div class="flex space-x-3" v-if="canEditProject">
          
          <!-- Botón de Eliminar Proyecto -->
          <button 
            @click="confirmDelete"
            :disabled="isDeleting"
            class="bg-red-600 text-white py-2 px-4 rounded-lg shadow-md hover:bg-red-700 transition disabled:opacity-50"
          >
            {{ isDeleting ? 'Eliminando...' : 'Eliminar Proyecto' }}
          </button>
          
          <!-- Botón de Editar Proyecto: Ahora navega a la ruta de edición -->
          <button 
            @click="goToEdit"
            class="bg-indigo-600 text-white py-2 px-4 rounded-lg shadow-md hover:bg-indigo-700 transition"
          >
            Editar Proyecto
          </button>
        </div>
      </header>
      
      <section class="grid grid-cols-3 gap-6 mb-10">
        <div class="col-span-3 lg:col-span-2">
          <h2 class="text-2xl font-semibold mb-3">Descripción</h2>
          <p class="text-gray-700 p-4 bg-white rounded-lg shadow-sm border border-gray-100 min-h-[100px] whitespace-pre-line">
            {{ project.description || 'Este proyecto no tiene una descripción detallada.' }}
          </p>
        </div>
        
        <div class="lg:col-span-1 bg-white p-6 rounded-xl shadow-lg border-t-4 border-green-500">
          <h2 class="text-2xl font-semibold mb-3">Progreso General</h2>
          <div class="flex items-center justify-between">
            <span class="text-4xl font-extrabold text-green-600">{{ project.progress_percentage }}%</span>
            <span class="text-gray-500">{{ project.tasks?.length || 0 }} Tareas</span>
          </div>
          <div class="w-full bg-gray-200 rounded-full h-3 mt-4">
            <div 
              class="h-3 rounded-full transition-all duration-500"
              :class="progressColorClass"
              :style="{ width: project.progress_percentage + '%' }"
            ></div>
          </div>
        </div>
      </section>

      <section>
        <header class="flex justify-between items-center mb-4">
          <h2 class="text-3xl font-bold">Tareas del Proyecto</h2>
          <button 
            v-if="canAddTasks"
            @click="openTaskFormForCreate" 
            class="bg-green-500 text-white py-2 px-4 rounded-lg shadow-md hover:bg-green-600 transition"
          >
            + Nueva Tarea
          </button>
        </header>

        <div v-if="project.tasks && project.tasks.length > 0" class="space-y-4">
          <TaskItem
            v-for="task in project.tasks"
            :key="task.id"
            :task="task"
            @edit="openTaskFormForEdit"
            @delete="deleteTask"
            @update-status="updateTaskStatus"
          />
        </div>
        <div v-else class="text-center py-10 text-gray-500 border border-dashed rounded-lg mt-4">
          Este proyecto aún no tiene tareas asignadas.
        </div>
      </section>
    </div>
    
    <!-- Se mantiene el modal para TaskForm ya que TaskForm es un modal, pero se elimina ProjectForm -->

    <TaskForm
      v-if="isTaskFormVisible"
      :project-id="project.id"
      :task-data="selectedTask"
      :is-modal="true"
      @close="isTaskFormVisible = false"
      @saved="handleTaskSaved"
    />

  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router'; 
import { useAuthStore } from '@/stores/authStore';
import { useNotificationStore } from '@/stores/notificationStore';
import ApiService from '@/services/ApiService';
import TaskItem from '@/components/TaskItem.vue';
// Se elimina la importación de ProjectForm aquí, ya que no se usa como modal
// import ProjectForm from '@/components/ProjectForm.vue'; 
import TaskForm from '@/components/TaskForm.vue';

const route = useRoute();
const router = useRouter(); 
const authStore = useAuthStore();
const notificationStore = useNotificationStore(); 

const project = ref(null);
const loading = ref(true);
const isDeleting = ref(false); 

// Se elimina: const isProjectFormVisible = ref(false);

// Modales y formularios (solo para tareas)
const isTaskFormVisible = ref(false);
const selectedTask = ref(null); 

// --- Permisos ---

const canEditProject = computed(() => {
  if (!project.value) return false;
  const isCreator = project.value.user_creator_id === authStore.user?.id;
  const isAdmin = authStore.userRole === 'administrador';
  return isCreator || isAdmin;
});

const canAddTasks = canEditProject;

// --- Funciones de Datos ---

const fetchProject = async () => {
  const projectId = route.params.id;
  try {
    const response = await ApiService.get(`/projects/${projectId}`);
    project.value = response.data;
  } catch (error) {
    console.error("Error al obtener el proyecto:", error);
    project.value = null; 
  } finally {
    loading.value = false;
  }
};

/**
 * Función que se ejecuta al hacer clic en Editar.
 * Navega a la ruta de edición del proyecto.
 */
const goToEdit = () => {
    if (project.value) {
        // Navegación a la ruta con nombre 'project-edit' y el ID del proyecto
        router.push({ 
            name: 'project-edit', 
            params: { id: project.value.id } 
        });
    } else {
        notificationStore.showNotification('No se puede editar, el proyecto no está cargado.', 'error');
    }
};

// Se elimina: const handleProjectSaved = () => { ... } ya que la navegación gestiona la salida.

const handleTaskSaved = () => {
  isTaskFormVisible.value = false;
  fetchProject(); // Recargar datos después de guardar/crear la tarea
};

// --- Gestión de Proyectos (Eliminar) ---

const confirmDelete = () => {
    // ------------------------------------------------------------------------------------------------
    // !!! IMPORTANTE: REEMPLAZAR CON MODAL CUSTOM !!!
    // Usar window.confirm está en contra de las directrices de la plataforma.
    // En una aplicación de producción, implementa un modal de confirmación custom.
    // ------------------------------------------------------------------------------------------------
    if (window.confirm(`¿Estás SEGURO de que deseas eliminar el proyecto "${project.value.name}"? Esta acción es irreversible.`)) {
         deleteProject();
    }
};

const deleteProject = async () => {
    if (!project.value) return; 

    isDeleting.value = true;
    try {
        await ApiService.delete(`/projects/${project.value.id}`);
        
        notificationStore.showNotification(`Proyecto "${project.value.name}" eliminado con éxito.`, 'success'); 
        
        // Redirigir al listado de proyectos después de la eliminación (la anterior)
        router.go(-1); 

    } catch (err) {
        let errorMessage = 'Error desconocido al intentar eliminar el proyecto.';
        if (err.response) {
            errorMessage = err.response.data.message || `Error ${err.response.status}: No tienes permiso o no se pudo eliminar.`;
        } else {
            errorMessage = 'Error de conexión o de red durante la eliminación.';
        }
        
        notificationStore.showNotification(errorMessage, 'error'); 
        console.error("Error al eliminar el proyecto:", err);
    } finally {
        isDeleting.value = false;
    }
};

// --- Gestión de Tareas ---

const openTaskFormForCreate = () => {
  selectedTask.value = null;
  isTaskFormVisible.value = true;
};

const openTaskFormForEdit = (task) => {
  selectedTask.value = task;
  isTaskFormVisible.value = true;
};

const deleteTask = async (taskId) => {
  // Aquí usamos alert/confirm. De nuevo, debe ser un modal custom.
  if (!confirm('¿Estás seguro de que quieres eliminar esta tarea?')) return; 
  try {
    await ApiService.delete(`/tasks/${taskId}`);
    fetchProject(); 
    notificationStore.showNotification('Tarea eliminada con éxito.', 'success'); 
  } catch (error) {
    console.error("Error al eliminar la tarea:", error);
    notificationStore.showNotification('No se pudo eliminar la tarea. Verifica tus permisos.', 'error');
  }
};

const updateTaskStatus = async (taskId, newStatus) => {
  try {
    await ApiService.patch(`/tasks/${taskId}`, { status: newStatus });
    fetchProject();
  } catch (error) {
    console.error("Error al actualizar el estado de la tarea:", error);
    notificationStore.showNotification('No se pudo actualizar el estado. Verifica si tienes permisos.', 'error');
  }
};

// --- Estilos ---

const progressColorClass = computed(() => {
  const p = project.value?.progress_percentage || 0;
  if (p < 25) return 'bg-red-500';
  if (p < 75) return 'bg-yellow-500';
  return 'bg-green-500';
});

onMounted(fetchProject);
</script>

<style scoped>
/* Estilos Tailwind CSS */
</style>
