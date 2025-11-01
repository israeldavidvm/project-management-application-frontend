<template>
  <div class="p-8 text-center bg-gray-50 min-h-screen flex flex-col justify-center">
    <h1 class="text-6xl font-extrabold text-gray-900 mb-6 tracking-tight">
      Gestión Inteligente de Proyectos 🚀
    </h1>
    <p class="text-xl text-gray-600 mb-12 max-w-2xl mx-auto">
      Tu plataforma centralizada para organizar, asignar y seguir el progreso de tus tareas de desarrollo.
    </p>
    
    <div v-if="authStore.isAuthenticated" class="max-w-md mx-auto">
      <div :class="[isDeveloper ? 'bg-indigo-100 border-indigo-400 text-indigo-700' : 'bg-green-100 border-green-400 text-green-700']" class="border p-8 rounded-xl shadow-lg">
        <p class="font-semibold text-2xl mb-3">¡Bienvenido de vuelta, {{ authStore.userName }}!</p>
        <p class="text-lg mt-2 mb-6">Tu rol es: <span class="font-bold uppercase">{{ authStore.userRole }}</span>.</p>
        
        <router-link :to="dashboardRoute" class="w-full inline-block py-3 px-6 text-lg font-bold rounded-lg shadow-md transition-all duration-300"
          :class="[isDeveloper ? 'bg-indigo-600 hover:bg-indigo-700 text-white' : 'bg-green-600 hover:bg-green-700 text-white']">
          Ir a mi Dashboard ({{ isDeveloper ? 'Desarrollador' : 'Administrador' }})
        </router-link>
      </div>
    </div>
    
    <div v-else class="max-w-md mx-auto">
      <div class="bg-blue-100 border border-blue-400 text-blue-700 p-8 rounded-xl shadow-lg">
        <p class="font-semibold text-2xl mb-4">Accede a tus herramientas de gestión.</p>
        <router-link :to="{ name: 'login' }" class="w-full inline-block py-3 px-6 text-lg font-bold rounded-lg shadow-md bg-blue-600 hover:bg-blue-700 text-white transition-all duration-300">
          Iniciar Sesión
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useAuthStore } from '@/stores/authStore';

const authStore = useAuthStore();

// Determina si el usuario es un desarrollador
const isDeveloper = computed(() => authStore.userRole === 'desarrollador');

// Determina la ruta del dashboard basado en el rol
const dashboardRoute = computed(() => {
  return isDeveloper.value ? '/dashboard/dev' : '/dashboard/admin';
});
</script>

<style scoped>
/* Estilos específicos */
</style>