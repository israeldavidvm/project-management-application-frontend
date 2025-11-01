import { defineStore } from 'pinia';
// Usamos ApiService directamente
import ApiService from '@/services/ApiService';

export const useUserStore = defineStore('userStore', {
    state: () => ({
        users: [],
        loading: false,
        error: null,
    }),
    actions: {
        /**
         * Fetches all users or filtered by role from the backend using ApiService.
         * @param {string | null} role - Optional role to filter by ('administrador', 'desarrollador').
         */
        async fetchUsers(role = null) {
            this.loading = true;
            this.error = null;
            try {
                let url = '/users';
                if (role) {
                    url += `?role=${role}`;
                }
                // Llamada directa a ApiService
                const response = await ApiService.get(url);
                this.users = response.data;
            } catch (error) {
                this.error = 'Error al cargar los usuarios.';
                console.error('Error fetching users:', error);
            } finally {
                this.loading = false;
            }
        },

        /**
         * Creates a new user using ApiService.
         * @param {object} userData - User data (name, email, password, role).
         */
        async createUser(userData) {
            this.loading = true;
            this.error = null;
            try {
                // Llamada directa a ApiService
                const response = await ApiService.post('/users', userData);
                
                // Actualización de estado
                this.users.push(response.data);
                return response.data;
            } catch (error) {
                this.error = 'Error al crear el usuario. Revise los datos.';
                console.error('Error creating user:', error);
                throw error;
            } finally {
                this.loading = false;
            }
        },

        /**
         * Updates an existing user using ApiService.
         * @param {number} userId - ID of the user to update.
         * @param {object} userData - User data to update.
         */
        async updateUser(userId, userData) {
            this.loading = true;
            this.error = null;
            try {
                // Llamada directa a ApiService
                const response = await ApiService.put(`/users/${userId}`, userData);
                
                // Actualización de estado
                const index = this.users.findIndex(u => u.id === userId);
                if (index !== -1) {
                    this.users[index] = response.data;
                }
                return response.data;
            } catch (error) {
                this.error = 'Error al actualizar el usuario. Revise los datos.';
                console.error('Error updating user:', error);
                throw error;
            } finally {
                this.loading = false;
            }
        },

        /**
         * Deletes a user using ApiService.
         * @param {number} userId - ID of the user to delete.
         */
        async deleteUser(userId) {
            this.loading = true;
            this.error = null;
            try {
                // Llamada directa a ApiService
                await ApiService.delete(`/users/${userId}`);
                
                // Actualización de estado
                this.users = this.users.filter(u => u.id !== userId);
            } catch (error) {
                this.error = 'Error al eliminar el usuario.';
                console.error('Error deleting user:', error);
                throw error;
            } finally {
                this.loading = false;
            }
        },
    },
});
