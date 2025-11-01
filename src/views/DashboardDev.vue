<template>
  <div class="p-8">
    <h1 class="text-4xl font-bold text-indigo-700 mb-6 border-b pb-2">
      Dashboard del Desarrollador
    </h1>

    <!-- 1. Manejo de Estado y Permisos -->
    <div v-if="loading" class="text-center py-10">
      <p class="text-xl text-indigo-600">Cargando datos de tus tareas y proyectos...</p>
    </div>
    <div v-else-if="!authStore.isAuthenticated" class="bg-blue-100 border border-blue-400 text-blue-700 p-6 rounded-lg shadow-md inline-block text-center w-full">
      <p class="font-semibold text-xl">Por favor, inicia sesión para acceder a tu panel.</p>
    </div>
    <div v-else-if="!isDeveloper" class="bg-red-100 border border-red-400 text-red-700 p-6 rounded-lg shadow-md inline-block text-center w-full">
      <p class="font-semibold text-xl">Acceso Denegado 🛑</p>
      <p class="text-lg mt-2">Este dashboard es solo para desarrolladores. Tu rol actual es: {{ authStore.userRole }}</p>
    </div>

    <!-- 2. Contenido del Dashboard para el Desarrollador -->
    <div v-else>
      <div class="mb-8 p-4 bg-indigo-50 rounded-lg shadow-sm">
        <p class="text-lg font-semibold text-indigo-800">
          Bienvenido, **{{ authStore.user.name }}** (Rol: Desarrollador)
        </p>
        <p class="text-sm text-indigo-600">
          Aquí verás tus proyectos asignados y el estado de tus tareas.
        </p>
      </div>

      <!-- Sección de Proyectos del Usuario y Resumen de Tareas -->
      <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">

        <!-- Columna de Proyectos Asignados -->
        <div class="bg-white p-6 rounded-xl shadow-lg border-t-4 border-indigo-500 md:col-span-2">
          <h3 class="text-2xl font-semibold mb-3 text-gray-800">Tus Proyectos ({{ projects.length }})</h3>
          
          <!-- Contenedor de Proyectos y Enlace de Creación -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              <!-- Tarjeta de Creación de Proyecto (router-link) -->
              <!-- Usamos el mismo estilo que en AdminDashboard -->
              <router-link to="/projects/create" class="flex flex-col items-center justify-center p-6 border-2 border-dashed border-indigo-300 rounded-xl hover:bg-indigo-50 transition min-h-[150px] shadow-sm">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-10 w-10 text-indigo-500 mb-2" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clip-rule="evenodd" />
                </svg>
                <span class="text-md text-indigo-600 font-semibold">Crear Nuevo Proyecto</span>
              </router-link>

              <!-- Componente ProjectCard.vue para cada proyecto -->
              <ProjectCard 
                  v-for="project in projects"
                  :key="project.id"
                  :project="project"
                  :is-admin="false"
              />
          </div>
        </div>
        
        <!-- Columna de Resumen de Tareas (Contadores Mejorados) -->
        <div class="p-0 rounded-xl shadow-lg border border-gray-100 bg-white">
          <h3 class="text-2xl font-semibold p-6 text-gray-800 border-b">Resumen de Tareas</h3>
          
          <ul class="space-y-0 divide-y divide-gray-100">
            <!-- Tareas Pendientes -->
            <li class="p-4 flex items-center justify-between transition duration-200 hover:bg-red-50">
              <div class="flex items-center space-x-3">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-6 h-6 text-red-600"><!-- Reloj/Time -->
                    <circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="16" y1="12" y2="16"/>
                </svg>
                <span class="font-medium text-lg text-gray-700">Pendientes</span>
              </div>
              <span class="text-3xl text-red-600 font-extrabold">{{ taskSummary.pendiente }}</span>
            </li>
            
            <!-- Tareas En Progreso -->
            <li class="p-4 flex items-center justify-between transition duration-200 hover:bg-yellow-50">
              <div class="flex items-center space-x-3">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-6 h-6 text-yellow-600"><!-- Cronómetro/Reloj en movimiento -->
                    <path d="M12 2a10 10 0 0 0-9.25 10A9.92 9.92 0 0 0 12 22c5.52 0 10-4.48 10-10a9.92 9.92 0 0 0-2.75-6.68"/>
                    <path d="M12 12V6"/><path d="M12 12l4 4"/>
                </svg>
                <span class="font-medium text-lg text-gray-700">En Progreso</span>
              </div>
              <span class="text-3xl text-yellow-600 font-extrabold">{{ taskSummary['en progreso'] }}</span>
            </li>
            
            <!-- Tareas Completadas -->
            <li class="p-4 flex items-center justify-between transition duration-200 hover:bg-green-50">
              <div class="flex items-center space-x-3">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-6 h-6 text-green-600"><!-- Checkmark -->
                    <polyline points="20 6 9 17 4 12"/>
                </svg>
                <span class="font-medium text-lg text-gray-700">Completadas</span>
              </div>
              <span class="text-3xl text-green-600 font-extrabold">{{ taskSummary.completada }}</span>
            </li>
            
            <!-- Total Asignadas -->
            <li class="p-4 flex items-center justify-between bg-indigo-50 border-t-2 border-indigo-200">
              <div class="flex items-center space-x-3">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-7 h-7 text-indigo-700"><!-- Total / Libro -->
                    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
                </svg>
                <span class="font-bold text-xl text-indigo-700">Total Asignadas</span>
              </div>
              <span class="text-4xl text-indigo-600 font-black">{{ taskSummary.total }}</span>
            </li>
          </ul>
        </div>
      </div>
      
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useAuthStore } from '@/stores/authStore';
import ApiService from '@/services/ApiService'; // Instancia principal para recursos
import ProjectCard from '@/components/ProjectCard.vue';

const authStore = useAuthStore();

const projects = ref([]);
const loading = ref(true);

const taskSummary = ref({
  pendiente: 0,
  'en progreso': 0,
  completada: 0,
  total: 0,
});

// Verifica el rol de desarrollador
const isDeveloper = computed(() => authStore.userRole === 'desarrollador');

// Función auxiliar para normalizar el texto (quitar acentos y minúsculas)
const normalizeStatus = (status) => {
  if (!status) return '';
  // Convierte a minúsculas, elimina acentos y reemplaza espacios con guiones
  return status.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().replace(/\s/g, '_');
};

// 1. Obtiene los proyectos del usuario autenticado
const fetchProjects = async () => {
  try {
    const response = await ApiService.get('/projects');
    projects.value = response.data;
  } catch (error) {
    console.error("Error al obtener proyectos:", error);
  }
};

// 2. Obtiene el resumen de tareas por estado (Ruta optimizada: /tasks/summary)
const fetchTaskSummary = async () => {
  try {
    // Intenta usar el endpoint optimizado del backend
    const response = await ApiService.get('/tasks/summary'); 
    const data = response.data;

    // El backend DEBE retornar un objeto con claves exactas o normalizadas: 
    // { pendiente: 5, 'en progreso': 2, completada: 8 }
    
    // Normalizamos las claves por si el backend retorna 'pendiente' o 'Pendiente'
    const normalizedData = {};
    for (const key in data) {
        normalizedData[normalizeStatus(key)] = data[key];
    }

    taskSummary.value.pendiente = normalizedData.pendiente || 0;
    // La clave 'en progreso' necesita un manejo especial si Laravel usa espacios o guiones
    taskSummary.value['en progreso'] = normalizedData['en progreso'] || normalizedData['en_progreso'] || 0; 
    taskSummary.value.completada = normalizedData.completada || 0;
    
    // Calcula el total con los datos obtenidos
    taskSummary.value.total = taskSummary.value.pendiente + taskSummary.value['en progreso'] + taskSummary.value.completada;

  } catch (error) {
    // Si falla la llamada (ej. 404, 500, error de red), usa la función de respaldo
    console.warn("Fallo en /tasks/summary o endpoint no encontrado. Usando función de respaldo:", error);
    await calculateSummaryFromAllTasks();
  }
};

// 2b. Función de respaldo para calcular el resumen (Ruta: /tasks/user)
const calculateSummaryFromAllTasks = async () => {
    try {
        // Obtiene la lista COMPLETA de tareas del usuario
        const response = await ApiService.get('/tasks/user'); 
        const tasks = response.data;

        const summary = {
            pendiente: 0,
            'en progreso': 0,
            completada: 0,
        };

        tasks.forEach(task => {
            // Normalizar el estado antes de contarlo (ej: "Pendiente" -> "pendiente")
            // Usamos una versión simple del status para el conteo local
            const status = task.status ? task.status.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "") : '';
            
            // Revisamos los estados que definimos en Vue
            if (status === 'pendiente') {
                summary.pendiente++;
            } else if (status === 'en progreso') {
                summary['en progreso']++;
            } else if (status === 'completada') {
                summary.completada++;
            }
        });

        taskSummary.value = { 
            ...summary, 
            total: tasks.length 
        };
        
        console.log("Resumen de tareas calculado por respaldo:", taskSummary.value);
        
    } catch (error) {
        console.error("Error FATAL al obtener todas las tareas del usuario y calcular el resumen:", error);
        taskSummary.value = { pendiente: 0, 'en progreso': 0, completada: 0, total: 0 };
    }
};

onMounted(async () => {
  if (authStore.isAuthenticated && isDeveloper.value) {
    try {
      // Cargamos ambos datos en paralelo
      await Promise.all([fetchProjects(), fetchTaskSummary()]);
    } catch (e) {
      console.error("Fallo al cargar datos del dashboard de desarrollador.", e);
    }
  }
  loading.value = false;
});
</script>

<style scoped>
/* Estilos Tailwind CSS */
</style>
