<template>
  <div id="app" class="min-h-screen bg-gray-50">
    <header class="bg-white shadow-md p-4 flex justify-between items-center">
      <router-link to="/" class="text-2xl font-bold text-blue-600">
        Gestor de Proyectos
      </router-link>

      <nav>
        <div v-if="authStore.isAuthenticated" class="flex items-center space-x-4">
          <span class="text-gray-700">Hola, 
            <strong class="font-semibold">{{ authStore.userName }}</strong>
          </span>
          
          <!-- Enlace condicional al Dashboard -->
          <router-link 
            :to="dashboardLink" 
            class="text-blue-600 hover:text-blue-800 font-medium px-3 py-1 bg-blue-50 rounded-md transition duration-150"
          >
            Dashboard {{ dashboardName }}
          </router-link>
          
          <button 
            @click="handleLogout"
            :disabled="authStore.loading"
            class="py-1 px-3 border border-red-500 text-sm rounded-md text-red-600 hover:bg-red-500 hover:text-white transition duration-150"
          >
            Cerrar Sesión
          </button>
        </div>
        <div v-else class="space-x-4">
          <router-link to="/login" class="text-gray-600 hover:text-blue-600 font-medium">
            Iniciar Sesión
          </router-link>
          <router-link to="/register" class="text-white bg-blue-600 py-1 px-3 rounded-md hover:bg-blue-700 transition duration-150">
            Registro
          </router-link>
        </div>
      </nav>
    </header>

    <main class="container mx-auto p-6">
      <router-view />
    </main>

    <!-- COMPONENTE GLOBAL DE NOTIFICACIONES AGREGADO AQUÍ -->
    <AppNotification />
    
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useAuthStore } from '@/stores/authStore';
import { useRouter } from 'vue-router';
// 👈 Importamos el componente de notificación
import AppNotification from '@/components/AppNotification.vue'; 

const authStore = useAuthStore();
const router = useRouter();

/**
 * Propiedad computada para determinar la ruta del dashboard
 */
const dashboardLink = computed(() => {
  if (authStore.userRole === 'administrador') {
    return '/dashboard/admin';
  } else if (authStore.userRole === 'desarrollador') {
    return '/dashboard/dev';
  }
  // Valor por defecto si no tiene un rol reconocido o está cargando
  return '/';
});

/**
 * Propiedad computada para mostrar el nombre del dashboard
 */
const dashboardName = computed(() => {
  if (authStore.userRole === 'administrador') {
    return 'Admin';
  } else if (authStore.userRole === 'desarrollador') {
    return 'Dev';
  }
  return '';
});

/**
 * Función para manejar el cierre de sesión
 */
async function handleLogout() {
  await authStore.logout();
  // Redirige a la página de inicio de sesión
  router.push('/login');
}
</script>
