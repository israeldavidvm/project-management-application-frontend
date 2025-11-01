<template>
  <div class="flex justify-between items-center p-4 bg-white shadow rounded-lg border-l-4" :class="statusBorderClass">
    
    <div class="flex-1 min-w-0 mr-4">
      <h4 class="text-lg font-semibold text-gray-900">{{ task.title }}</h4>
      <p class="text-sm text-gray-500 truncate">{{ task.description || 'Sin descripción.' }}</p>
      <div class="mt-2 text-xs space-x-3">
        <span class="font-medium text-indigo-600">Asignado: {{ task.user_assignee?.name || 'Nadie' }}</span>
      </div>
    </div>

    <div class="flex items-center space-x-4">
      
      <div class="relative">
        <select
          v-model="currentStatus"
          @change="emit('update-status', task.id, currentStatus)"
          class="appearance-none bg-white border py-2 px-3 pr-8 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
          :class="statusTextClass"
        >
          <option v-for="status in statusOptions" :key="status" :value="status">
            {{ status.charAt(0).toUpperCase() + status.slice(1) }}
          </option>
        </select>
        <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
          <svg class="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
        </div>
      </div>

      <button 
        @click="emit('edit', task)"
        class="text-indigo-600 hover:text-indigo-900 p-1 rounded-full hover:bg-gray-100"
        title="Editar Tarea"
      >
        <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zm-5.657 5.657L11.828 6.243 9 3.414 6.172 6.243l4.95 4.95zM4 16h16V4H4zM6 14h8V6H6z"/></svg>
      </button>

      <button 
        @click="emit('delete', task.id)"
        class="text-red-600 hover:text-red-900 p-1 rounded-full hover:bg-red-100"
        title="Eliminar Tarea"
      >
        <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 100 2v6a1 1 0 100-2V8z" clip-rule="evenodd"/></svg>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';

const props = defineProps({
  task: {
    type: Object,
    required: true,
  },
});

const emit = defineEmits(['edit', 'delete', 'update-status']);

// Opciones de estado que el desarrollador puede seleccionar
const statusOptions = ['pendiente', 'en progreso', 'completada'];
const currentStatus = ref(props.task.status); // Estado reactivo local

// Clase de borde para la tarjeta basada en el estado
const statusBorderClass = computed(() => {
  switch (props.task.status) {
    case 'completada':
      return 'border-green-500';
    case 'en progreso':
      return 'border-yellow-500';
    default:
      return 'border-red-500';
  }
});

// Clase de texto para el selector de estado
const statusTextClass = computed(() => {
  switch (currentStatus.value) {
    case 'completada':
      return 'text-green-700 bg-green-50 border-green-300';
    case 'en progreso':
      return 'text-yellow-700 bg-yellow-50 border-yellow-300';
    default:
      return 'text-red-700 bg-red-50 border-red-300';
  }
});
</script>

<style scoped>
/* Ocultar flecha nativa del select para controlarla con ícono SVG */
select {
  -webkit-appearance: none;
  -moz-appearance: none;
  text-indent: 1px;
  text-overflow: '';
}
</style>