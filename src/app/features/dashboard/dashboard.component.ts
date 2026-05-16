import { Component, OnInit, inject } from '@angular/core';
import { ApiService } from '../../core/services/api.service';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  private apiService = inject(ApiService);

  public chart: any;

  resumenAdmin: any = {
    totalProductos: 0,
    equiposOperativos: 0,
    donacionesPendientes: 0,
    solicitudesPendientes: 0
  };

  impactoTotal: number = 0;
  alertasStock: number = 0;

  cargando: boolean = true;

  ngOnInit(): void {
    this.cargarEstadisticas();
  }

  private cargarEstadisticas(): void {
    this.apiService.getResumenDashboard().subscribe({
      next: (data: any) => {
        this.resumenAdmin = data;
        this.cargando = false;

        if (data.productosPorCategoria) {
          this.crearGraficoCategoria(data.productosPorCategoria);
        }
      },
      error: (error: any) => {
        console.error('Fallo al traer el resumen de administración', error);
        this.cargando = false;
      }
    });

    this.apiService.getImpactoGlobal().subscribe({
      next: (datos: number) => this.impactoTotal = datos,
      error: (err: any) => console.error('Fallo al traer Impacto', err)
    });

    this.apiService.getAlertasStock().subscribe({
      next: (datos: any[]) => this.alertasStock = datos.length,
      error: (err: any) => console.error('Fallo al traer Alertas', err)
    });
  }

  crearGraficoCategoria(datosCategoria: any): void {
    const etiquetas = Object.keys(datosCategoria);
    const valores = Object.values(datosCategoria);

    this.chart = new Chart('graficoCategorias', {
      type: 'doughnut',
      data: {
        labels: etiquetas,
        datasets: [{
          label: 'Cantidad de Productos',
          data: valores,
          backgroundColor: ['#0d3b4e', '#41b883', '#ffc107', '#e74c3c', '#9b59b6'], hoverOffset: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'right' }
        }
      }
    });
  }
}