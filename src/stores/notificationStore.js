import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useNotificationStore = defineStore('notification', () => {
  const message = ref('');
  const type = ref('info'); // Puede ser 'success', 'error', 'warning', 'info'
  const isVisible = ref(false);
  const timeoutId = ref(null);

  /**
   * Muestra una notificación temporal.
   * @param {string} msg - El mensaje a mostrar.
   * @param {string} notificationType - El tipo de notificación (success, error, etc.).
   * @param {number} duration - Duración en milisegundos.
   */
  const showNotification = (msg, notificationType = 'info', duration = 3000) => {
    // Limpiar el timeout anterior si existe
    if (timeoutId.value) {
      clearTimeout(timeoutId.value);
    }

    message.value = msg;
    type.value = notificationType;
    isVisible.value = true;

    // Ocultar automáticamente después de la duración
    timeoutId.value = setTimeout(() => {
      hideNotification();
    }, duration);
  };

  const hideNotification = () => {
    isVisible.value = false;
    clearTimeout(timeoutId.value);
    timeoutId.value = null;
  };

  return { 
    message, 
    type, 
    isVisible, 
    showNotification, 
    hideNotification 
  };
});
