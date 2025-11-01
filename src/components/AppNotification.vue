<template>
  <Transition name="slide-fade">
    <div 
      v-if="store.isVisible"
      :class="notificationClasses"
      class="fixed bottom-5 right-5 z-[2000] p-4 rounded-lg shadow-xl flex items-start max-w-sm transition-all duration-300 transform border-2"
      role="alert"
    >
      <div class="flex-shrink-0 mr-3 mt-0.5">
        <!-- Icono simple basado en el tipo -->
        <svg v-if="store.type === 'success'" class="w-6 h-6 fill-current" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M0 11l2-2 5 5L18 3l2 2L7 18z"/></svg>
        <svg v-else-if="store.type === 'error'" class="w-6 h-6 fill-current" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zm-1-9V6h2v3h-2zm0 4v-2h2v2h-2z"/></svg>
        <svg v-else-if="store.type === 'warning'" class="w-6 h-6 fill-current" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M10 2a8 8 0 100 16 8 8 0 000-16zM9 6v6h2V6H9zm0 8v-2h2v2H9z"/></svg>
        <svg v-else class="w-6 h-6 fill-current" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M10 2a8 8 0 100 16 8 8 0 000-16zM9 6v8h2V6H9z"/></svg>
      </div>
      
      <!-- *** CAMBIO CLAVE: Usamos v-html para renderizar las etiquetas HTML *** -->
      <div class="flex-grow prose prose-sm text-white max-w-none">
        <div v-html="store.message" class="text-sm"></div>
      </div>

      <button 
        @click="store.hideNotification"
        class="ml-4 text-white opacity-70 hover:opacity-100 mt-0.5"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
      </button>
    </div>
  </Transition>
</template>

<script setup>
import { computed } from 'vue';
import { useNotificationStore } from '@/stores/notificationStore'; // Asumiendo esta ruta

const store = useNotificationStore();

const notificationClasses = computed(() => {
  // Ajuste en las clases para añadir bordes y que se vea mejor
  switch (store.type) {
    case 'success':
      return 'bg-green-600 text-white border-green-800';
    case 'error':
      return 'bg-red-700 text-white border-red-900';
    case 'warning':
      return 'bg-yellow-500 text-gray-900 border-yellow-700';
    case 'info':
    default:
      return 'bg-blue-600 text-white border-blue-800';
  }
});
</script>

<style scoped>
/* Transiciones para que la notificación entre y salga suavemente */
.slide-fade-enter-active {
  transition: all 0.3s ease-out;
}

.slide-fade-leave-active {
  transition: all 0.5s cubic-bezier(1, 0.5, 0.8, 1);
}

.slide-fade-enter-from,
.slide-fade-leave-to {
  transform: translateX(100%);
  opacity: 0;
}

/* Los estilos 'prose' de Tailwind (aunque no está importado) 
  ayudan a dar formato a los elementos HTML inyectados (p, ul, li).
  Si no tienes instalado `@tailwindcss/typography`, puedes necesitar 
  añadir estilos a mano para 'ul' y 'li' aquí. 
*/
</style>
