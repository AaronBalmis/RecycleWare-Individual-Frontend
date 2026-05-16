import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { Producto, Categoria, Estado, Disponibilidad } from '../../../core/models/producto.interface';

@Component({
  selector: 'app-inventory',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule],
  templateUrl: './inventory.component.html',
  styleUrl: './inventory.component.scss',
})
export class InventoryComponent implements OnInit {
  private apiService = inject(ApiService);
  private fb = inject(FormBuilder);
  private cdr = inject(ChangeDetectorRef);

  // --- VARIABLES DE DATOS ---
  productos: Producto[] = []; // El catálogo original intacto
  productosFiltrados: Producto[] = [];
  categorias: any[] = [];
  estadosProducto: any[] = [];
  disponibilidades: any[] = [];

  // --- VARIABLES PARA LOS DESPLEGABLES ---
  categoriasUnicas: string[] = [];
  estadosUnicos: string[] = [];
  disponibilidadesUnicas: string[] = [];

// --- VARIABLES DE FILTRADO ---
  textoBusqueda: string = '';
  categoriaFiltro: string = '';
  estadoFiltro: string = '';
  disponibilidadFiltro: string = '';

  // --- VARIABLES DE ORDENACIÓN ---
  columnaOrden: string = ''; // Guardará si estamos ordenando por 'categoria', 'estado', etc.
  ordenAscendente: boolean = true;

  // --- VARIABLES DE PAGINACIÓN ---
  paginaActual: number = 1;
  itemsPorPagina: number = 5;
  productosPaginados: Producto[] = []; 

  // --- VARIABLES DE VISTA ---
  mostrarFormulario: boolean = false; 
  productoForm!: FormGroup; // El grupo que contendrá el formulario

  // --- VARIABLES PARA LOS SELECTS DEL FORMULARIO ---
  categoriasCompletas: Categoria[] = [];
  estadosCompletos: Estado[] = [];
  disponibilidadesCompletas: Disponibilidad[] = [];

  // --- VARIABLE PARA EDITAR UN PRODUCTO ---
  productoEnEdicion: Producto | null = null;

  ngOnInit(): void {
    this.productoForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.maxLength(100)]],
      descripcion: ['', [Validators.required, Validators.maxLength(200)]],
      imagenUrl: ['', [Validators.maxLength(500)]],
      idCategoria: ['', Validators.required],
      idEstado: ['', Validators.required],
      idDisponibilidad: ['', Validators.required]
    });

    this.cargarDesplegables();
    this.cargarInventario();
  }
  private cargarInventario(): void {
    this.apiService.getProductosTotales().subscribe({
      next: (datosDelBackend: Producto[]) => {
        this.productos = datosDelBackend;
        this.productosFiltrados = datosDelBackend;
        
        this.categoriasUnicas = [...new Set(datosDelBackend.map(p => p.categoria.nombre))];
        this.estadosUnicos = [...new Set(datosDelBackend.map(p => p.estado.nombre))];
        this.disponibilidadesUnicas = [...new Set(datosDelBackend.map(p => p.disponibilidad.nombre))]; 

        this.categoriasCompletas = Array.from(new Map(datosDelBackend.map(p => [p.categoria.id, p.categoria])).values());
        this.estadosCompletos = Array.from(new Map(datosDelBackend.map(p => [p.estado.id, p.estado])).values());
        this.disponibilidadesCompletas = Array.from(new Map(datosDelBackend.map(p => [p.disponibilidad.id, p.disponibilidad])).values());

        this.aplicarFiltros(); 
      },
      error: (error: any) => console.error('Fallo', error)
    });
  }

  cargarDesplegables(): void {
    this.apiService.getCategorias().subscribe({
      next: (data: any) => {
        this.categorias = data;
        this.cdr.detectChanges();
      },
      error: (err: any) => console.error('Error cargando categorías', err)
    });

    this.apiService.getEstadosProducto().subscribe({
      next: (data: any) => {
        this.estadosProducto = data;
        this.cdr.detectChanges();
      },
      error: (err: any) => console.error('Error cargando estados', err)
    });

    this.apiService.getDisponibilidad().subscribe({
      next: (data: any) => {
        this.disponibilidades = data;
        this.cdr.detectChanges();
      },
      error: (err: any) => console.error('Error cargando disponibilidad', err)
    });
  }

  aplicarFiltros(): void {
    this.productosFiltrados = this.productos.filter((prod) => {
      const coincideTexto =
        prod.nombre.toLowerCase().includes(this.textoBusqueda.toLowerCase()) ||
        prod.id.toString().includes(this.textoBusqueda);
      const coincideCategoria =
        this.categoriaFiltro === ''
          ? true
          : prod.categoria.nombre === this.categoriaFiltro;
      const coincideEstado =
        this.estadoFiltro === ''
          ? true
          : prod.estado.nombre === this.estadoFiltro;
      const coincideDisponibilidad =
        this.disponibilidadFiltro === ''
          ? true
          : prod.disponibilidad.nombre === this.disponibilidadFiltro;

      return (
        coincideTexto &&
        coincideCategoria &&
        coincideEstado &&
        coincideDisponibilidad
      );
    });

    this.paginaActual = 1;
    this.aplicarOrden();
  }

  // ---  MÉTODOS DE ORDENACIÓN ---

  cambiarOrden(columna: string): void {
    if (this.columnaOrden === columna) {
      this.ordenAscendente = !this.ordenAscendente; 
    } else {
      this.columnaOrden = columna;
      this.ordenAscendente = true; 
    }
    this.aplicarOrden();
  }

  private aplicarOrden(): void {
    if (this.columnaOrden) {
      this.productosFiltrados.sort((a, b) => {
        let valorA: string | number = '';
        let valorB: string | number = '';

        switch (this.columnaOrden) {
          case 'id': valorA = a.id; valorB = b.id; break;
          case 'nombre': valorA = a.nombre.toLowerCase(); valorB = b.nombre.toLowerCase(); break;
          case 'categoria': valorA = a.categoria.nombre.toLowerCase(); valorB = b.categoria.nombre.toLowerCase(); break;
          case 'estado': valorA = a.estado.nombre.toLowerCase(); valorB = b.estado.nombre.toLowerCase(); break;
          case 'disponibilidad': valorA = a.disponibilidad.nombre.toLowerCase(); valorB = b.disponibilidad.nombre.toLowerCase(); break;
        }

        if (valorA < valorB) return this.ordenAscendente ? -1 : 1;
        if (valorA > valorB) return this.ordenAscendente ? 1 : -1;

        
        if (a.id < b.id) return this.ordenAscendente ? -1 : 1;
        if (a.id > b.id) return this.ordenAscendente ? 1 : -1;
        return 0;
      });
    }
    this.aplicarPaginacion(); 
  }

  // Extrae 5 productos por página
  aplicarPaginacion(): void {
    const inicio = (this.paginaActual - 1) * this.itemsPorPagina;
    const fin = inicio + this.itemsPorPagina;
    this.productosPaginados = this.productosFiltrados.slice(inicio, fin);
  }

  // Se ejecuta al pulsar los botones "Anterior" o "Siguiente"
  cambiarPagina(nuevaPagina: number): void {
    this.paginaActual = nuevaPagina;
    this.aplicarPaginacion();
  }

  // Calcula el total de páginas (ej. 9 productos / 5 = 2 páginas)
  get totalPaginas(): number {
    return Math.ceil(this.productosFiltrados.length / this.itemsPorPagina);
  }

  // --- MÉTODOS DEL FORMULARIO ---
  toggleFormulario(): void {
    this.mostrarFormulario = !this.mostrarFormulario;
    if (!this.mostrarFormulario) {
      this.productoForm.reset();
      this.productoForm.patchValue({ idCategoria: '', idEstado: '', idDisponibilidad: '' }); 
      this.productoEnEdicion = null; 
    }
  }

  guardarProducto(): void {
    if (this.productoForm.valid) {
      const valores = this.productoForm.value;

      const datosGuardar = {
        nombre: valores.nombre,
        descripcion: valores.descripcion,
       imagenUrl: valores.imagenUrl ? valores.imagenUrl : null,
        categoria: { id: Number(valores.idCategoria) },
        estado: { id: Number(valores.idEstado) },
        disponibilidad: { id: Number(valores.idDisponibilidad) }
      };
console.log('PAQUETE QUE SE ENVÍA A SPRING BOOT:', datosGuardar);
      if (this.productoEnEdicion) {
        // --- CAMINO 1: ACTUALIZAR (PUT) ---
        this.apiService.actualizarProducto(this.productoEnEdicion.id, datosGuardar).subscribe({
          next: () => {
            this.toggleFormulario();
            this.cargarInventario(); // Recarga la tabla con los nuevos datos
          },
          error: (err) => console.error('Error al actualizar', err)
        });
      } else {
        // --- CAMINO 2: CREAR NUEVO (POST) ---
        this.apiService.crearProducto(datosGuardar).subscribe({
          next: () => {
            this.toggleFormulario();
            this.cargarInventario(); 
          },
          error: (err) => console.error('Error al crear', err)
        });
      }
    } else {
      this.productoForm.markAllAsTouched(); 
    }
  }

  editarProducto(producto: Producto): void {
    this.productoEnEdicion = producto; 
    
    this.productoForm.patchValue({
      nombre: producto.nombre,
      descripcion: producto.descripcion,
      imagenUrl: producto.imagenUrl || '',
      idCategoria: producto.categoria.id,
      idEstado: producto.estado.id,
      idDisponibilidad: producto.disponibilidad.id
    });
    
    this.mostrarFormulario = true; 
  }

  eliminarProducto(id: number): void {
    const confirmacion = window.confirm('¿Estás seguro de que deseas eliminar este producto? Esta acción no se puede deshacer.');
    
    if (confirmacion) {
      this.apiService.eliminarProducto(id).subscribe({
        next: () => {
          this.cargarInventario();
        },
        error: (err) => {
          console.error('Error al intentar eliminar el producto', err);
          alert('Hubo un error al intentar eliminar el producto.');
        }
      });
    }
  }
}
