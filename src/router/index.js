import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/authStore'; 
import HomeView from '@/views/HomeView.vue';
import LoginView from '@/views/LoginView.vue';
import RegisterView from '@/views/RegisterView.vue'; 
import DashboardDev from '@/views/DashboardDev.vue';
import DashboardAdmin from '@/views/DashboardAdmin.vue';
import ProjectDetail from '@/views/ProjectDetail.vue'; 
import ProjectForm from '@/components/ProjectForm.vue'; 
import UserManagement from '@/views/UserManagement.vue'; 

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/login',
      name: 'login',
      component: LoginView,
      meta: { requiresAuth: false },
    },
    { 
      path: '/register', 
      name: 'register', 
      component: RegisterView, 
      meta: { requiresAuth: false } 
    },
    
    // --- Rutas Protegidas ---
    
    // Dashboards
    { 
      path: '/dashboard/dev', 
      name: 'dashboardDev', 
      component: DashboardDev, 
      meta: { requiresAuth: true, roles: ['desarrollador'] } 
    },
    { 
      path: '/dashboard/admin', 
      name: 'dashboardAdmin', 
      component: DashboardAdmin, 
      meta: { requiresAuth: true, roles: ['administrador'] } 
    },

    // Gestión de Proyectos
    {
      path: '/projects/create',
      name: 'project-create',
      component: ProjectForm, 
      meta: { requiresAuth: true, roles: ['administrador', 'desarrollador'] },
      // ⚠️ ELIMINADO: Ya no necesitamos pasar { project: null }, 
      // la ausencia de 'id' en la URL indica "Crear".
    },
    {
      path: '/projects/:id/edit', 
      name: 'project-edit',
      component: ProjectForm,
      meta: { requiresAuth: true, roles: ['administrador', 'desarrollador'] },
      // OK: Esto pasa el parámetro ':id' como prop 'id' al componente.
      props: true 
    },
    {
      path: '/projects/:id',
      name: 'project-detail',
      component: ProjectDetail,
      meta: { requiresAuth: true }, 
    },

    // --- Gestión de Usuarios (SOLO ADMINISTRADORES) ---
    {
      path: '/admin/users',
      name: 'admin-users',
      component: UserManagement, 
      meta: { requiresAuth: true, roles: ['administrador'] } 
    },
  ],
});


/**
 * Global Navigation Guard para proteger rutas y verificar roles
 */
router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore();
  
  // 1. Cargar datos del usuario si hay token pero no hay estado (ej: recarga de página)
  if (authStore.accessToken && !authStore.user) {
    if (to.meta.requiresAuth || to.name === 'home') {
        await authStore.fetchMe();
    }
  }

  const requiresAuth = to.meta.requiresAuth;
  const requiredRoles = to.meta.roles;
  const userRole = authStore.userRole;
  
  // Función auxiliar para redirigir al dashboard correcto
  const redirectHome = () => {
    return userRole === 'administrador' ? { name: 'dashboardAdmin' } : { name: 'dashboardDev' };
  };

  if (requiresAuth && !authStore.isAuthenticated) {
    // Caso A: Requiere autenticación, pero no está logueado -> Ir a Login
    return next({ name: 'login' });
    
  } else if (!requiresAuth && authStore.isAuthenticated && (to.name === 'login' || to.name === 'register')) {
    // Caso B: Está logueado e intenta ir a Login/Register -> Redirigir a su dashboard
    return next(redirectHome());

  } else if (requiresAuth && requiredRoles && !requiredRoles.includes(userRole)) {
    // Caso C: Está logueado, pero no tiene el rol requerido para esta ruta -> Redirigir a su dashboard
    console.warn(`Acceso denegado. Rol ${userRole} no autorizado para ${to.path}.`);
    
    // Redirigir a su dashboard principal
    const targetRoute = redirectHome();
    if (to.name !== targetRoute.name) {
        return next(targetRoute);
    }
    // Si ya estamos en la ruta correcta, simplemente detenemos la navegación
    return next(false);
  }

  // Caso D: Todo bien -> Permite el acceso
  next();
});

export default router;
