import { Routes } from '@angular/router';

export const routes: Routes = [
  // Ruta inicial: Redirige al login si se accede a la raíz
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  // Ruta de Autenticación (Independiente del layout administrativo)
  { 
    path: 'login', 
    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent) 
  },

  // Rutas del Panel Administrativo (Envueltas en el Layout con Sidebar)
  {
    path: 'admin',
    loadComponent: () => import('./layout/admin-layout/admin-layout.component').then(m => m.AdminLayoutComponent),
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { 
        path: 'dashboard', 
        loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent) 
      },
      { 
        path: 'usuarios', 
        loadComponent: () => import('./features/users/user/user.component').then(m => m.UsersComponent) 
      },
      { 
        path: 'inventario', 
        loadComponent: () => import('./features/inventory/inventory/inventory.component').then(m => m.InventoryComponent) 
      },
      { 
        path: 'solicitudes', 
        loadComponent: () => import('./features/requests/request-list/request-list.component').then(m => m.RequestListComponent) 
      },
      { 
        path: 'moderacion', 
        loadComponent: () => import('./features/moderation/moderation-panel/moderation-panel.component').then(m => m.ModerationPanelComponent) 
      },
      { 
        path: 'configuracion', 
        loadComponent: () => import('./features/config/config-panel/config-panel.component').then(m => m.ConfigPanelComponent) 
      },
      { 
        path: 'perfil', 
        loadComponent: () => import('./features/profile/profile/profile.component').then(m => m.ProfileComponent) 
      }
    ]
  },

  // Ruta comodín para manejar errores 404
  { path: '**', redirectTo: 'login' }
];