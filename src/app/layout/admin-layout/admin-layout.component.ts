import { Component, inject } from '@angular/core';
import { Router, RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.services'; 

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './admin-layout.component.html',
  styleUrl: './admin-layout.component.scss'
})

export class AdminLayoutComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  isSidebarOpen: boolean = false;

  cerrarSesion(): void {
    // 1. Borramos la sesión
    this.authService.logout();
    
    // 2. Redirigimos al login
    this.router.navigate(['/login']);
  }
  
  toggleSidebar(): void {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  closeSidebar(): void {
    this.isSidebarOpen = false;
  }
}