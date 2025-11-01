<template>
  <router-link 
    :to="`/projects/${project.id}`"
    class="block bg-white border border-gray-200 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden"
  >
    <div class="p-5">
      <div class="mb-4 flex justify-between items-start">
        <h3 class="text-xl font-bold text-gray-800 line-clamp-1">{{ project.name }}</h3>
        <span 
          :class="[isAdmin ? 'bg-indigo-100 text-indigo-800' : 'bg-green-100 text-green-800']"
          class="text-xs font-semibold px-2 py-0.5 rounded-full"
        >
          {{ isAdmin ? 'Admin' : 'Mi Proyecto' }}
        </span>
      </div>

      <p class="text-sm text-gray-500 mb-4 line-clamp-2">{{ project.description || 'Sin descripción.' }}</p>
      
      <div class="mb-4">
        <div class="flex justify-between text-xs font-medium mb-1">
          <span class="text-gray-700">Progreso:</span>
          <span class="text-green-600">{{ project.progress_percentage }}%</span>
        </div>
        <div class="w-full bg-gray-200 rounded-full h-2.5">
          <div 
            class="h-2.5 rounded-full transition-all duration-500"
            :class="progressColorClass"
            :style="{ width: project.progress_percentage + '%' }"
          ></div>
        </div>
      </div>

      <div class="text-xs text-gray-400 border-t pt-3">
        Creador: <span class="font-medium text-gray-600">{{ project.user_creator?.name || 'N/A' }}</span>
        <div class="mt-1">
            Tareas: <span class="font-medium">{{ project.tasks?.length || 0 }}</span>
        </div>
      </div>
    </div>
  </router-link>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  project: {
    type: Object,
    required: true,
  },
  isAdmin: {
    type: Boolean,
    default: false,
  }
});

// Calcula la clase de color para la barra de progreso
const progressColorClass = computed(() => {
  const p = props.project.progress_percentage;
  if (p < 25) return 'bg-red-500';
  if (p < 75) return 'bg-yellow-500';
  return 'bg-green-500';
});
</script>

<style scoped>
/* Sin estilos específicos, se usa Tailwind CSS */
</style>