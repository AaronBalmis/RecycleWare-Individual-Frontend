import { Component, OnInit, inject } from '@angular/core';
// Importamos nuestro servicio
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  // 1. Inyectamos el servicio
  private apiService = inject(ApiService);

  // 2. Variables reactivas que la vista (HTML) estará vigilando
  impactoTotal: number = 0;
  equiposEntregados: number = 0;
  alertasStock: number = 0;

  // El ngOnInit se ejecuta automáticamente en cuanto la pantalla carga
  ngOnInit(): void {
    this.cargarEstadisticas();
  }

 private cargarEstadisticas(): void {
    // Suscripción 1: Impacto Global
    this.apiService.getImpactoGlobal().subscribe({
      next: (datosDelBackend: number) => { // <-- Le decimos que será un número
        this.impactoTotal = datosDelBackend;
      },
      error: (error: any) => { // <-- Le decimos a TypeScript que acepte cualquier error
        console.error('Fallo al traer el Impacto Global', error);
      }
    });

    // Suscripción 2: Equipos Entregados
    this.apiService.getEquiposEntregados().subscribe({
      next: (datosDelBackend: number) => { // <-- Le decimos que será un número
        this.equiposEntregados = datosDelBackend;
      },
      error: (error: any) => { 
        console.error('Fallo al traer los Equipos Entregados', error);
      }
    });

    // Suscripción 3: Alertas de Stock
    this.apiService.getAlertasStock().subscribe({
      next: (datosDelBackend: any[]) => { // <-- Le decimos que será un Array
        this.alertasStock = datosDelBackend.length; 
      },
      error: (error: any) => { 
        console.error('Fallo al traer las Alertas de Stock', error);
      }
    });
  }
}