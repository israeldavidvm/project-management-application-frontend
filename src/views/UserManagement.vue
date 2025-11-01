<template>
  <div class="user-admin-page p-6 md:p-10 bg-gray-50 min-h-screen">
    <div class="max-w-7xl mx-auto">
      
      <!-- Título de la Sección y Acciones -->
      <header class="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
        <h1 class="text-3xl md:text-4xl font-extrabold text-gray-900 border-b-4 border-indigo-500 pb-2 mb-4 md:mb-0">
          Gestión de Usuarios (Administrador)
        </h1>
        
        <!-- Botón de Creación Mejorado -->
        <button 
          @click="openCreateForm"
          class="flex items-center space-x-2 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-xl shadow-lg hover:bg-indigo-700 transition duration-300 ease-in-out transform hover:scale-105 active:scale-95 disabled:opacity-60 disabled:pointer-events-none"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clip-rule="evenodd" />
          </svg>
          <span>Crear Nuevo Usuario</span>
        </button>
      </header>
      
      <!-- Indicador de carga -->
      <div v-if="userStore.loading" class="text-center p-8 text-indigo-600 text-lg">
        <svg class="animate-spin h-6 w-6 mr-3 inline-block" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        Cargando usuarios...
      </div>
      
      <!-- Mensaje de error -->
      <div v-if="userStore.error" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-xl relative shadow-md" role="alert">
        <strong class="font-bold">Error:</strong>
        <span class="block sm:inline">{{ userStore.error }}</span>
      </div>

      <!-- Componente de la tabla de usuarios -->
      <UserTable 
        v-if="!userStore.loading && userStore.users.length > 0" 
        :users="userStore.users" 
        @edit="openEditForm"
        @delete="handleDelete"
        class="mt-8 bg-white shadow-xl rounded-xl"
      />
      
      <!-- Mostrar mensaje si no hay usuarios -->
      <p v-else-if="!userStore.loading && userStore.users.length === 0" class="text-center p-8 text-gray-500 bg-white rounded-xl shadow-md mt-8">
        No hay usuarios registrados. Usa el botón "Crear Nuevo Usuario" para empezar.
      </p>

      <!-- Modal/Formulario de Creación/Edición -->
      <UserForm v-if="isFormOpen" :editing-user="userToEdit" @close="closeForm" />
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { useUserStore } from '@/stores/userStore';
import { useNotificationStore } from '@/stores/notificationStore'; // Asegúrate de importar la store de notificaciones
import UserTable from '@/components/UserTable.vue'; // Asumo que estos están definidos
import UserForm from '@/components/UserForm.vue';   // Asumo que estos están definidos

const userStore = useUserStore();
const notificationsStore = useNotificationStore(); // Inicializa la store de notificaciones
const isFormOpen = ref(false);
const userToEdit = ref(null);

onMounted(() => {
  userStore.fetchUsers();
});

function openCreateForm() {
  userToEdit.value = null; 
  isFormOpen.value = true;
}

function openEditForm(user) {
  userToEdit.value = user;
  isFormOpen.value = true;
}

function closeForm() {
  isFormOpen.value = false;
  userToEdit.value = null;
}

async function handleDelete(userId) {
  // *** REEMPLAZO DE confirm() por una notificación/modal custom ***
  notificationsStore.showNotification(
    '¿Está seguro de que desea eliminar este usuario? Esta acción no se puede deshacer.',
    'warning',
    0, // Duración 0 significa que debe ser cerrado por el usuario
    true, // Es una confirmación
    async () => { // Función de callback si el usuario confirma
      try {
        await userStore.deleteUser(userId);
        notificationsStore.showNotification('Usuario eliminado con éxito.', 'success', 3000);
      } catch (e) {
        let message = userStore.error || 'Fallo la eliminación desde la vista.';
        notificationsStore.showNotification(`Error al eliminar: ${message}`, 'error', 5000);
        console.error('Fallo la eliminación:', e);
      }
    }
  );
  // *** IMPORTANTE: Si estás usando el confirm() nativo de JS, Laravel Canvas lo bloquea. 
  // Debes usar un modal/confirmación personalizado, como he ejemplificado con la store de notificaciones.
}
</script>

<style scoped>
/* Estilos Tailwind se manejan en las clases */
.user-admin-page {
  /* Estas clases ya están definidas con Tailwind en el template, pero las dejo aquí por si se requieren estilos específicos no-Tailwind */
}
</style>
