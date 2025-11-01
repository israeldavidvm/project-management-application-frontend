<template>
  <div class="p-8">
    <h1 class="text-4xl font-extrabold text-indigo-700 mb-6 border-b pb-2">
      Panel de Administración
    </h1>

    <div v-if="loading" class="text-center py-10">
      <p class="text-xl text-indigo-600">Cargando datos del sistema...</p>
    </div>
    <div v-else-if="!authStore.isAuthenticated" class="bg-blue-100 border border-blue-400 text-blue-700 p-6 rounded-lg shadow-md inline-block text-center w-full">
      <p class="font-semibold text-xl">Por favor, inicia sesión para acceder al panel.</p>
    </div>
    <div v-else-if="!isAdmin" class="bg-red-100 border border-red-400 text-red-700 p-6 rounded-lg shadow-md inline-block text-center w-full">
      <p class="font-semibold text-xl">Acceso Denegado 🛑</p>
      <p class="text-lg mt-2">No tienes permisos de administrador para ver este panel.</p>
    </div>
    
    <div v-else>
      <p class="text-xl text-gray-600 mb-6 p-4 bg-indigo-50 rounded-lg shadow-sm">
        Bienvenido, <span class="font-bold text-indigo-800">{{ authStore.userName }}</span>. Vista consolidada de la plataforma.
      </p>

      <div class="flex justify-end mb-10 space-x-4">
        <router-link to="/admin/users" class="flex items-center px-6 py-3 bg-purple-600 text-white font-bold rounded-xl shadow-lg hover:bg-purple-700 transition duration-150 transform hover:scale-[1.02] active:scale-100">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 mr-2" viewBox="0 0 20 20" fill="currentColor">
                <path d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" />
            </svg>
            Administrar Usuarios
        </router-link>
      </div>
      <section class="mb-10">
        <h2 class="text-3xl font-bold mb-4 border-b-2 border-indigo-200 pb-2 text-indigo-700">Todos los Proyectos ({{ projects.length }})</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          
          <router-link to="/projects/create" class="flex flex-col items-center justify-center p-6 border-2 border-dashed border-indigo-400 rounded-xl hover:bg-indigo-50 transition min-h-[180px] shadow-md bg-white">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-12 w-12 text-indigo-600 mb-2" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clip-rule="evenodd" />
            </svg>
            <span class="text-lg text-indigo-600 font-bold">Crear Nuevo Proyecto</span>
            <span class="text-sm text-indigo-400 mt-1">Haga clic para iniciar</span>
          </router-link>

          <ProjectCard
            v-for="project in projects"
            :key="project.id"
            :project="project"
            :is-admin="true"
          />
        </div>
      </section>

      <section class="mb-10">
        <h2 class="text-3xl font-bold mb-4 border-b-2 border-indigo-200 pb-2 text-indigo-700">Tareas Filtradas ({{ filteredTasks.length }})</h2>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div class="p-4 bg-white rounded-xl shadow-lg border-l-4 border-indigo-500">
                <p class="text-sm font-medium text-gray-500">Total de Tareas</p>
                <p class="text-3xl font-bold text-indigo-800">{{ taskSummary.total }}</p>
            </div>
            <div class="p-4 bg-white rounded-xl shadow-lg border-l-4 border-red-500">
                <p class="text-sm font-medium text-gray-500">Pendientes</p>
                <p class="text-3xl font-bold text-red-800">{{ taskSummary.pendiente }}</p>
            </div>
            <div class="p-4 bg-white rounded-xl shadow-lg border-l-4 border-yellow-500">
                <p class="text-sm font-medium text-gray-500">En Progreso</p>
                 <p class="text-3xl font-bold text-yellow-800">{{ taskSummary['en progreso'] }}</p>
            </div>
            <div class="p-4 bg-white rounded-xl shadow-lg border-l-4 border-green-500">
                <p class="text-sm font-medium text-gray-500">Completadas</p>
                 <p class="text-3xl font-bold text-green-800">{{ taskSummary.completada }}</p>
            </div>
        </div>
        <div class="bg-white p-6 rounded-xl shadow-md mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          
          <div>
            <label for="filter-status" class="block text-sm font-medium text-gray-700 mb-1">Filtrar por Estado</label>
            <select id="filter-status" v-model="selectedStatus" class="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md" @change="fetchFilteredTasks">
              <option value="">Todos los Estados</option>
              <option value="pendiente">Pendiente</option>
              <option value="en progreso">En Progreso</option>
              <option value="completada">Completada</option>
            </select>
          </div>

          <div>
            <label for="filter-project" class="block text-sm font-medium text-gray-700 mb-1">Filtrar por Proyecto</label>
            <select id="filter-project" v-model="selectedProject" class="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md" @change="fetchFilteredTasks">
              <option value="">Todos los Proyectos</option>
              <option v-for="project in projects" :key="project.id" :value="project.id">{{ project.name }}</option>
            </select>
          </div>

          <div>
            <label for="filter-user" class="block text-sm font-medium text-gray-700 mb-1">Filtrar por Usuario</label>
            <select id="filter-user" v-model="selectedUser" class="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md" @change="fetchFilteredTasks">
              <option value="">Todos los Usuarios</option>
              <option v-for="user in developers" :key="user.id" :value="user.id">{{ user.name }} ({{ user.email }})</option>
            </select>
          </div>
        </div>

        <div class="bg-white shadow-xl rounded-xl overflow-hidden">
          <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200">
              <thead class="bg-gray-50">
                <tr>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tarea</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Proyecto</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Asignado a</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                </tr>
              </thead>
              <tbody class="bg-white divide-y divide-gray-200">
                <tr v-if="filteredTasks.length === 0">
                    <td colspan="4" class="px-6 py-4 whitespace-nowrap text-center text-gray-500">
                        No se encontraron tareas con los filtros seleccionados.
                    </td>
                </tr>
                <tr v-for="task in filteredTasks" :key="task.id" class="hover:bg-indigo-50 transition">
                  <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{{ task.title }}</td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{{ task.project ? task.project.name : 'N/A' }}</td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {{ task.user_assignee ? task.user_assignee.name : 'Sin asignar' }}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <span :class="getStatusClass(task.status)">
                      {{ task.status }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section>
        <h2 class="text-3xl font-bold mb-4 border-b-2 border-indigo-200 pb-2 text-indigo-700">Usuarios Desarrolladores ({{ developers.length }})</h2>
        <div class="bg-white shadow-xl rounded-xl p-4">
          <ul class="space-y-1">
            <li v-for="user in developers" :key="user.id" class="p-3 border-b border-gray-100 last:border-b-0 flex justify-between items-center hover:bg-indigo-50 transition rounded-md">
              <div class="flex items-center space-x-3">
                <span class="inline-block h-2 w-2 rounded-full bg-indigo-500"></span>
                <p class="font-medium text-gray-800">{{ user.name }}</p>
              </div>
              <p class="text-sm text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">{{ user.email }}</p>
            </li>
          </ul>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useAuthStore } from '@/stores/authStore';
import ProjectCard from '@/components/ProjectCard.vue';
import ApiService from '@/services/ApiService'; 

const authStore = useAuthStore();

const projects = ref([]); 
const developers = ref([]); 
const filteredTasks = ref([]); 
const loading = ref(true);

// Variables de filtro para tareas
const selectedStatus = ref('');
const selectedProject = ref('');
const selectedUser = ref('');

// Nuevo: Inicializa taskSummary como una ref, no como computed
const taskSummary = ref({
    pendiente: 0,
    'en progreso': 0,
    completada: 0,
    total: 0,
});

// Verifica si el usuario autenticado tiene el rol de administrador
const isAdmin = computed(() => authStore.userRole === 'administrador');

// Función auxiliar para normalizar el texto (quitar acentos y minúsculas)
const normalizeStatus = (status) => {
  if (!status) return '';
  // Convierte a minúsculas, elimina acentos y reemplaza espacios con guiones
  return status.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().replace(/\s/g, '_');
};


// Mappers y Helpers (getStatusClass no requiere cambios)
const getStatusClass = (status) => {
  const baseClass = 'px-2 inline-flex text-xs leading-5 font-semibold rounded-full ';
  if (!status) return baseClass + 'bg-gray-100 text-gray-800';
  
  const lowerStatus = status.toLowerCase();
  
  if (lowerStatus === 'completada') {
    return baseClass + 'bg-green-100 text-green-800';
  } else if (lowerStatus === 'en progreso') {
    return baseClass + 'bg-yellow-100 text-yellow-800';
  } else if (lowerStatus === 'pendiente') {
    return baseClass + 'bg-red-100 text-red-800';
  } else {
    return baseClass + 'bg-gray-100 text-gray-800';
  }
};

/**
 * NUEVA FUNCIÓN: Obtiene el resumen de TODAS las tareas del sistema.
 * Asume un endpoint /tasks/summary que devuelve {pendiente: X, 'en progreso': Y, completada: Z}.
 */
const fetchTaskSummary = async () => {
    try {
        // Asumiendo que el endpoint /tasks/summary ahora devuelve el resumen global para el admin
        const response = await ApiService.get('/tasks/summary'); 
        const data = response.data;

        // Normalizar y asignar los valores
        const normalizedData = {};
        for (const key in data) {
            normalizedData[normalizeStatus(key)] = data[key];
        }
        
        // Asignación directa a la ref taskSummary
        taskSummary.value.pendiente = normalizedData.pendiente || 0;
        // Manejo de la clave 'en progreso' con posible guion bajo
        taskSummary.value['en progreso'] = normalizedData['en progreso'] || normalizedData['en_progreso'] || 0; 
        taskSummary.value.completada = normalizedData.completada || 0;
        
        // Calcula el total
        taskSummary.value.total = taskSummary.value.pendiente + taskSummary.value['en progreso'] + taskSummary.value.completada;

    } catch (error) {
        console.error("Error al obtener el resumen de tareas global:", error);
        // Resetear en caso de fallo
        taskSummary.value = { pendiente: 0, 'en progreso': 0, completada: 0, total: 0 };
    }
};


/**
 * Obtiene las tareas filtradas del Backend (sin modificar taskSummary)
 */
const fetchFilteredTasks = async () => {
  if (!authStore.isAuthenticated || !isAdmin.value) return;
  
  // Construir los parámetros de consulta
  const params = new URLSearchParams();
  
  if (selectedStatus.value) {
    params.append('status', selectedStatus.value);
  }
  if (selectedProject.value) {
    params.append('project_id', selectedProject.value);
  }
  if (selectedUser.value) {
    params.append('user_assignee_id', selectedUser.value);
  }
  
  const url = `/tasks?${params.toString()}`;
  
  try {
    const response = await ApiService.get(url); 
    filteredTasks.value = response.data; 
    
  } catch (error) {
    console.error("Error fetching filtered tasks:", error);
    filteredTasks.value = [];
  }
};


// Función única de carga inicial para proyectos
const fetchProjects = async () => {
  try {
    const response = await ApiService.get('/projects');
    projects.value = response.data; 
  } catch (error) {
    console.error("Error fetching projects:", error);
  }
};

const fetchUsers = async () => {
  try {
    // Asumiendo que /users devuelve todos los usuarios
    const response = await ApiService.get('/users'); 
    // Mantiene el filtrado en el frontend para obtener solo 'desarrollador' para el selector de filtro
    developers.value = response.data.filter(u => u.role === 'desarrollador'); 
  } catch (error) {
    console.error("Error fetching users:", error);
  }
};


onMounted(async () => {
  if (authStore.isAuthenticated && isAdmin.value) {
    try {
      // Cargar datos base para los selectores (Projects y Users) y el resumen
      await Promise.all([
        fetchProjects(), 
        fetchUsers(),
        fetchTaskSummary() // NUEVO: Cargar el resumen global del sistema
      ]);
      
      // Cargar la lista inicial de tareas (sin filtros)
      await fetchFilteredTasks(); 
      
    } catch (e) {
      console.error("Failed to load dashboard data.", e);
    }
  }
  loading.value = false;
});
</script>

<style scoped>
/* Estilos Tailwind CSS */
</style>