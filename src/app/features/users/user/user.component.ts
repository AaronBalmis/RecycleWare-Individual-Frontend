import { Component, OnInit, inject, NgZone, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms'; // Añadimos Forms
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.services';
import { Usuario, Rol } from '../../../core/models/usuario.model';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './user.component.html',
  styleUrl: './user.component.scss',
})
export class UsersComponent implements OnInit {
  private apiService = inject(ApiService);
  private authService = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);
  private zone = inject(NgZone);
  private fb = inject(FormBuilder);

  usuarios: Usuario[] = [];           
  usuariosFiltrados: Usuario[] = [];
  
  cargando: boolean = false;
  adminIdActual: number | undefined;

  // Variables para filtros y orden
  filtroRol: string = 'TODOS'; 
  ordenRol: 'asc' | 'desc' = 'asc';

  // Propiedades para el Modal y Edición
  editForm!: FormGroup;
  mostrarModal: boolean = false;
  usuarioSeleccionado: Usuario | null = null;

  ngOnInit(): void {
    const sesion = this.authService.getUsuarioActual();
    this.adminIdActual = sesion?.usuario?.id;
    
    this.initEditForm();
    this.cargarUsuarios();
  }

  esModoEdicion: boolean = false; 

  initEditForm(): void {
    this.editForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(3)]],
      dni: [''],
      correo: ['', [Validators.required, Validators.email]],
      password: [''], 
      telefono: ['', [Validators.required, Validators.pattern('^[0-9]{9,15}$')]],
      direccion: ['', [Validators.required]],
      localidad: ['', [Validators.required]],
      codigoPostal: ['', [Validators.required, Validators.pattern('^[0-9]{5}$')]],
      razonSocial: [''],
      nombreContacto: [''],
      rol: ['PARTICULAR', [Validators.required]]
    });
  }

  abrirModalCrear(): void {
    this.esModoEdicion = false;
    this.usuarioSeleccionado = null;
    this.editForm.reset({ rol: 'PARTICULAR' }); 
    
    this.editForm.get('dni')?.setValidators([
      Validators.required, 
      Validators.pattern('^[0-9]{8}[A-Za-z]$') 
    ]);
    this.editForm.get('password')?.setValidators([Validators.required, Validators.minLength(8)]);
    
    this.editForm.get('dni')?.updateValueAndValidity();
    this.editForm.get('password')?.updateValueAndValidity();

    this.mostrarModal = true;
  }
  
  abrirModalEditar(user: Usuario): void {
    this.esModoEdicion = true;
    this.usuarioSeleccionado = user;
    
    this.editForm.get('dni')?.clearValidators();
    this.editForm.get('password')?.clearValidators();
    this.editForm.get('dni')?.updateValueAndValidity();
    this.editForm.get('password')?.updateValueAndValidity();

    this.editForm.patchValue({
      nombre: user.nombre,
      correo: user.correo,
      telefono: user.telefono,
      direccion: user.direccion,
      localidad: user.localidad,
      codigoPostal: user.codigoPostal,
      razonSocial: user.razonSocial,
      nombreContacto: user.nombreContacto,
      rol: user.rol
    });

    this.mostrarModal = true;
  }

  cerrarModal(): void {
    this.mostrarModal = false;
    this.usuarioSeleccionado = null;
    this.editForm.reset();
  }

  guardarCambios(): void {
    if (this.editForm.invalid) return;

    if (this.esModoEdicion && this.usuarioSeleccionado) {
      // MODO EDICIÓN (PUT)
      const datosActualizados = {
        ...this.usuarioSeleccionado,
        ...this.editForm.value
      };
      this.apiService.actualizarUsuario(datosActualizados).subscribe({
        next: () => {
          this.cerrarModal();
          this.cargarUsuarios();
        },
        error: (err) => console.error('Error al actualizar', err)
      });
    } else {
      // MODO CREACIÓN (POST)
      const nuevoUsuario = this.editForm.value;
      this.apiService.crearUsuario(nuevoUsuario).subscribe({
        next: () => {
          this.cerrarModal();
          this.cargarUsuarios();
        },
        error: (err) => alert('Error al crear el usuario. Verifica que el DNI o el correo no existan ya.')
      });
    }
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
