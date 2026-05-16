import { Component, OnInit, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ApiService } from '../../../core/services/api.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-moderacion',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './moderation.component.html',
  styleUrl: './moderation.component.scss',
})
export class ModeracionComponent implements OnInit {
  private apiService = inject(ApiService);

  donacionesPendientes: any[] = [];
  solicitudesPendientes: any[] = [];
  mensajesContacto: any[] = [];
  mensajeSeleccionado: any = null;
  pestanaActiva: string = 'donaciones';
  cargando: boolean = true;
  http: any;
  baseUrl: any;
  solicitudesAprobadas: any[] = [];
  donacionesEnCurso: any[] = [];
  historialSolicitudes: any[] = [];
  historialDonaciones: any[] = [];

  ngOnInit(): void {
    this.cargarDatos();
  }

  cargarDatos(): void {
    this.cargando = true;

    this.apiService.getDonacionesPendientes().subscribe({
      next: (data) => (this.donacionesPendientes = data),
      error: (err) => console.error('Error al cargar donaciones', err),
    });

    this.apiService.getSolicitudesPendientes().subscribe({
      next: (data) => (this.solicitudesPendientes = data),
      error: (err) => console.error('Error al cargar solicitudes', err),
    });

    this.apiService.getMensajesContacto().subscribe({
      next: (data) => {
        this.mensajesContacto = data;
        this.cargando = false;
      },
      error: (err) => {
        console.error('Error al cargar mensajes', err);
        this.cargando = false;
      },
    });

    this.apiService.getSolicitudesAprobadas().subscribe({
      next: (data) => this.solicitudesAprobadas = data,
      error: (err) => console.error(err)
    });

    this.apiService.getDonacionesEnCurso().subscribe({
      next: (data) => this.donacionesEnCurso = data,
      error: (err) => console.error(err)
    });

    this.apiService.getHistorialSolicitudes().subscribe({
      next: (data) => this.historialSolicitudes = data,
      error: (err) => console.error(err)
    });

    this.apiService.getHistorialDonaciones().subscribe({
      next: (data) => this.historialDonaciones = data,
      error: (err) => console.error(err)
    });
    
  }

  cambiarPestana(pestana: string): void {
    this.pestanaActiva = pestana;
  }

  procesarDonacion(id: number): void {
    if (confirm('¿Confirmas que esta donación pasa a fase de recogida?')) {
      this.apiService.aprobarDonacion(id).subscribe({
        next: () => this.cargarDatos(), // Recargamos la lista
        error: (err) => console.error(err),
      });
    }
  }

  gestionarSolicitud(id: number, accion: 'aprobar' | 'rechazar'): void {
    const llamada =
      accion === 'aprobar'
        ? this.apiService.aprobarSolicitud(id)
        : this.apiService.rechazarSolicitud(id);

    llamada.subscribe({
      next: () => this.cargarDatos(),
      error: (err) => console.error(err),
    });
  }

  rechazarDonacion(id: number): void {
    if (confirm('¿Estás seguro de que quieres rechazar y eliminar esta oferta de donación?')) {
      this.apiService.rechazarDonacion(id).subscribe({
        next: () => this.cargarDatos(),
        error: (err) => console.error('Error al rechazar la donación', err)
      });
    }
  }

  seleccionarMensaje(mensaje: any): void {
    this.mensajeSeleccionado = mensaje;
  }

  borrarMensaje(id: number): void {
    if (confirm('¿Seguro que quieres eliminar este mensaje de forma permanente?')) {
      this.apiService.eliminarMensaje(id).subscribe({
        next: () => {
          this.cargarDatos();
          this.mensajeSeleccionado = null;
        },
        error: (err) => console.error('Error al eliminar mensaje', err)
      });
    }
  }

  marcarComoEntregada(id: number): void {
    if(confirm('¿Confirmas que el equipo ha sido entregado físicamente al usuario?')) {
      this.apiService.entregarSolicitud(id).subscribe(() => this.cargarDatos());
    }
  }

  avanzarEstadoDonacion(id: number, estadoActual: string): void {
    const operacion = estadoActual === 'En Recogida' 
      ? this.apiService.recibirDonacion(id) 
      : this.apiService.procesarDonacion(id);

    operacion.subscribe(() => this.cargarDatos());
  }

}
