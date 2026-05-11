import { Component, OnInit, inject, ChangeDetectorRef, NgZone } from '@angular/core';

import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.services'; 
import { Usuario, Rol } from '../../../core/models/usuario.model';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './user.component.html',
  styleUrl: './user.component.scss',
})
export class UsersComponent implements OnInit {
  private apiService = inject(ApiService);
  private authService = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);
  private zone = inject(NgZone);

  usuarios: Usuario[] = [];           
  usuariosFiltrados: Usuario[] = [];
  
  cargando: boolean = false;
  adminIdActual: number | undefined;

  // Variables para filtros y orden
  filtroRol: string = 'TODOS'; 
  ordenRol: 'asc' | 'desc' = 'asc';


  ngOnInit(): void {
    const sesion = this.authService.getUsuarioActual();
    this.adminIdActual = sesion?.usuario?.id;

    this.cargarUsuarios();
  }

  cargarUsuarios(): void {
    this.cargando = true;
    this.apiService.getUsuarios().subscribe({
      next: (data) => {
        this.zone.run(() => {
          this.usuarios = data.filter(u => u.rol !== Rol.INVITADO);
          this.aplicarFiltrosYOrden(); 
          this.cargando = false;
        });
      },
      error: (err) => {
        console.error('Error al cargar usuarios', err);
        this.zone.run(() => {
          this.cargando = false;
        });
      }
    });
  }

  cambiarFiltro(nuevoFiltro: string): void {
    this.filtroRol = nuevoFiltro;
    this.aplicarFiltrosYOrden();
  }

  alternarOrdenRol(): void {
    this.ordenRol = this.ordenRol === 'asc' ? 'desc' : 'asc';
    this.aplicarFiltrosYOrden();
  }

  aplicarFiltrosYOrden(): void {
    let resultado = [...this.usuarios];
    if (this.filtroRol !== 'TODOS') {
      resultado = resultado.filter(user => user.rol === this.filtroRol);
    }

    resultado.sort((a, b) => {
      const rolA = a.rol || '';
      const rolB = b.rol || '';
      
      if (rolA < rolB) return this.ordenRol === 'asc' ? -1 : 1;
      if (rolA > rolB) return this.ordenRol === 'asc' ? 1 : -1;
      return 0;
    });

    this.usuariosFiltrados = resultado;
  }

  eliminarUsuario(id: number): void {
    if (id === this.adminIdActual) {
      alert('Por seguridad, no puedes eliminar tu propia cuenta de administrador.');
      return;
    }

    if (confirm('¿Estás seguro de que deseas eliminar este usuario?')) {
      this.apiService.eliminarUsuario(id).subscribe({
        next: () => this.cargarUsuarios(),
        error: (err) => alert('Error al eliminar el usuario.')
      });
    }
  }

  getBadgeClass(rol: Rol | undefined | null): string {
    if (!rol) return 'bg-dark';
    const classes: Record<string, string> = {
      'ADMIN': 'bg-danger',
      'EMPRESA': 'bg-success',
      'PARTICULAR': 'bg-primary',
      'INVITADO': 'bg-secondary'
    };
    return classes[rol] || 'bg-dark';
  }


}
