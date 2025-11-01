<template>
  <div class="bg-white shadow-xl rounded-xl overflow-hidden mt-6">
    <div class="overflow-x-auto">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
            <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre</th>
            <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
            <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rol</th>
            <th scope="col" class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          <tr v-for="user in users" :key="user.id" class="hover:bg-indigo-50 transition">
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{{ user.id }}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{{ user.name }}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{{ user.email }}</td>
            <td class="px-6 py-4 whitespace-nowrap">
              <span :class="getRoleClass(user.role)">
                {{ user.role }}
              </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-center text-sm font-medium space-x-2">
              <button 
                @click="$emit('edit', user)" 
                class="text-indigo-600 hover:text-indigo-900 transition p-1 rounded-md hover:bg-indigo-100"
                aria-label="Editar usuario"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 inline-block" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zm-5.657 5.657l-4.95 4.95A1 1 0 005.105 16H8a1 1 0 001-1v-2.895l4.95-4.95-2.828-2.828z" />
                </svg>
              </button>
              <button 
                @click="$emit('delete', user.id)" 
                class="text-red-600 hover:text-red-900 transition p-1 rounded-md hover:bg-red-100"
                aria-label="Eliminar usuario"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 inline-block" viewBox="0 0 20 20" fill="currentColor">
                  <path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd" />
                </svg>
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { defineProps, defineEmits } from 'vue';

const props = defineProps({
  users: {
    type: Array,
    required: true,
  },
});

const emit = defineEmits(['edit', 'delete']);

/**
 * Retorna las clases de Tailwind CSS basadas en el rol.
 * @param {string} role 
 * @returns {string}
 */
const getRoleClass = (role) => {
  const baseClass = 'px-2 inline-flex text-xs leading-5 font-semibold rounded-full capitalize ';
  const lowerRole = role ? role.toLowerCase() : 'desconocido';

  if (lowerRole === 'administrador') {
    return baseClass + 'bg-purple-100 text-purple-800';
  } else if (lowerRole === 'desarrollador') {
    return baseClass + 'bg-blue-100 text-blue-800';
  } else {
    return baseClass + 'bg-gray-100 text-gray-800';
  }
};
</script>

<style scoped>
/* Estilos específicos si fueran necesarios, pero usamos Tailwind */
</style>
