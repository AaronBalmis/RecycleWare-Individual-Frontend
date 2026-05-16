import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service'; 

@Component({
  selector: 'app-configuracion',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './configuration.component.html',
  styleUrl: './configuration.component.scss'
})
export class ConfiguracionComponent implements OnInit {
  private apiService = inject(ApiService);
  private fb = inject(FormBuilder);
  private cdr = inject(ChangeDetectorRef); 

  // Estados
  categorias: any[] = [];
  cargandoCategorias: boolean = false;
  mostrarModalCategorias: boolean = false;
  mostrarModalLogisticos: boolean = false;
  pestanaLogisticaActiva: 'donaciones' | 'solicitudes' | 'disponibilidad' = 'donaciones';
  datosLogisticos: any[] = [];
  logisticoForm!: FormGroup;
  mostrarModalEstadosProducto: boolean = false;
  estadosProducto: any[] = [];
  
  // Formulario para crear categoría
  categoriaForm!: FormGroup;

  ngOnInit(): void {
    this.categoriaForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(2)]]
    });
    this.logisticoForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(2)]]
    });
  }

  abrirModalCategorias(): void {
    this.mostrarModalCategorias = true;
    this.cargarCategorias();
  }

  cerrarModal(): void {
    this.mostrarModalCategorias = false;
    this.categoriaForm.reset();
  }

  cargarCategorias(): void {
    this.cargandoCategorias = true;
    this.apiService.getCategorias().subscribe({
      next: (data: any) => {
        this.categorias = data;
        this.cargandoCategorias = false;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        console.error('Error al cargar categorías', err);
        this.cargandoCategorias = false;
        this.cdr.detectChanges();
      }
    });
  }

  guardarCategoria(): void {
    if (this.categoriaForm.invalid) return;

    this.apiService.crearCategoria(this.categoriaForm.value).subscribe({
      next: () => {
        this.categoriaForm.reset();
        this.cargarCategorias(); 
      },
      error: (err: any) => alert('Error al crear. ¿Quizás el nombre ya existe?')
    });
  }

  eliminarCategoria(id: number): void {
    if (confirm('¿Seguro que deseas eliminar esta categoría? Si hay productos usándola, podría haber errores.')) {
      this.apiService.eliminarCategoria(id).subscribe({
        next: () => this.cargarCategorias(),
        error: (err: any) => alert('Error al eliminar la categoría.')
      });
    }
  }

  abrirModalLogisticos(): void {
    this.mostrarModalLogisticos = true;
    this.pestanaLogisticaActiva = 'donaciones';
    this.cargarDatosLogisticos(); 
  }

  cerrarModalLogisticos(): void {
    this.mostrarModalLogisticos = false;
  }

  cambiarPestanaLogistica(pestana: 'donaciones' | 'solicitudes' | 'disponibilidad'): void {
    this.pestanaLogisticaActiva = pestana;
    this.cargarDatosLogisticos();
  }

  cargarDatosLogisticos(): void {
    let peticion;
    if (this.pestanaLogisticaActiva === 'donaciones') peticion = this.apiService.getEstadosDonacion();
    else if (this.pestanaLogisticaActiva === 'solicitudes') peticion = this.apiService.getEstadosSolicitud();
    else peticion = this.apiService.getDisponibilidad();

    peticion.subscribe({
      next: (data: any) => {
        this.datosLogisticos = data;
        this.cdr.detectChanges(); // Forzamos a Angular a repintar la tabla
      },
      error: (err: any) => console.error('Error al cargar datos logísticos', err)
    });
  }

  guardarLogistico(): void {
    if (this.logisticoForm.invalid) return;

    let peticion;
    if (this.pestanaLogisticaActiva === 'donaciones') peticion = this.apiService.crearEstadoDonacion(this.logisticoForm.value);
    else if (this.pestanaLogisticaActiva === 'solicitudes') peticion = this.apiService.crearEstadoSolicitud(this.logisticoForm.value);
    else peticion = this.apiService.crearDisponibilidad(this.logisticoForm.value);

    peticion.subscribe({
      next: () => {
        this.logisticoForm.reset();
        this.cargarDatosLogisticos(); // Refrescamos la tabla tras crear
      },
      error: (err: any) => alert('Error al crear el estado.')
    });
  }

  eliminarLogistico(id: number): void {
    if (!confirm('¿Seguro que deseas eliminar este estado?')) return;

    let peticion;
    if (this.pestanaLogisticaActiva === 'donaciones') peticion = this.apiService.eliminarEstadoDonacion(id);
    else if (this.pestanaLogisticaActiva === 'solicitudes') peticion = this.apiService.eliminarEstadoSolicitud(id);
    else peticion = this.apiService.eliminarDisponibilidad(id);

    peticion.subscribe({
      next: () => this.cargarDatosLogisticos(),
      error: (err: any) => alert('Error al eliminar.')
    });
  }

  abrirModalEstadosProducto(): void {
    this.mostrarModalEstadosProducto = true;
    this.cargarEstadosProducto();
  }

  cargarEstadosProducto(): void {
    this.apiService.getEstadosProducto().subscribe({
      next: (data: any) => {
        this.estadosProducto = data;
        this.cdr.detectChanges();
      },
      error: (err: any) => console.error('Error al cargar estados de producto', err)
    });
  }

  guardarEstadoProducto(): void {
    if (this.logisticoForm.invalid) return; 

    this.apiService.crearEstadoProducto(this.logisticoForm.value).subscribe({
      next: () => {
        this.logisticoForm.reset();
        this.cargarEstadosProducto();
      },
      error: (err: any) => alert('Error al crear el estado.')
    });
  }

  eliminarEstadoProducto(id: number): void {
    if (!confirm('¿Seguro que deseas eliminar este estado físico?')) return;

    this.apiService.eliminarEstadoProducto(id).subscribe({
      next: () => this.cargarEstadosProducto(),
      error: (err: any) => alert('Error al eliminar.')
    });
  }
}