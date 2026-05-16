import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Producto } from '../models/producto.interface';
import { Usuario } from '../models/usuario.model';


@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private http = inject(HttpClient);

  private baseUrl = environment.apiUrl;

  // --- MÉTODOS DEL DASHBOARD ---

  getResumenDashboard(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/dashboard/admin-resumen`, { withCredentials: true });
  }

  getImpactoGlobal(): Observable<number> {
    return this.http.get<number>(`${this.baseUrl}/dashboard/impacto-global`, { withCredentials: true });
  }

  getAlertasStock(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/dashboard/alertas-stock`, { withCredentials: true });
  }

  // --- MÉTODOS DEL INVENTARIO ---

  getProductosTotales(): Observable<Producto[]> {
    return this.http.get<Producto[]>(`${this.baseUrl}/productos`);
  }

  getProductosDisponibles(): Observable<Producto[]> {
    return this.http.get<Producto[]>(`${this.baseUrl}/productos/disponibles`);
  }

  crearProducto(producto: any): Observable<Producto> {
    return this.http.post<Producto>(`${this.baseUrl}/productos`, producto, { withCredentials: true });
  }

  actualizarProducto(id: number, producto: any): Observable<Producto> {
    return this.http.put<Producto>(`${this.baseUrl}/productos/${id}`, producto, { withCredentials: true });
  }

  eliminarProducto(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/productos/${id}`, { withCredentials: true });
  }

  // --- MÉTODOS USUARIOS ---

  actualizarUsuario(datos: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/usuario`, datos, { withCredentials: true });
  }

  cambiarPassword(datos: any): Observable<any> {
    return this.http.patch(`${this.baseUrl}/usuario/cambiar-password`, datos, { withCredentials: true });
  }

  getUsuarios(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(`${this.baseUrl}/usuario`, { withCredentials: true });
  }

  eliminarUsuario(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/usuario/${id}`, { withCredentials: true });
  }

  buscarUsuarios(cadena: string): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(`${this.baseUrl}/usuario/name/contiene/${cadena}`, { withCredentials: true });
  }

  crearUsuario(usuario: Usuario): Observable<any> {
    return this.http.post(`${this.baseUrl}/usuario`, usuario, { withCredentials: true });
  }

  // ---- ENDPOINTS DE CONFIGURACIÓN (CATEGORÍAS) ----

  getCategorias(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/config/categorias`, { withCredentials: true });
  }

  crearCategoria(categoria: { nombre: string; descripcion: string }): Observable<any> {
    return this.http.post(`${this.baseUrl}/config/categorias`, categoria, { withCredentials: true });
  }

  eliminarCategoria(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/config/categorias/${id}`, { withCredentials: true });
  }

  // --- MÉTODOS DONACIONES ---

  getEstadosDonacion(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/config/estados-donacion`, { withCredentials: true });
  }
  crearEstadoDonacion(estado: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/config/estados-donacion`, estado, { withCredentials: true });
  }
  eliminarEstadoDonacion(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/config/estados-donacion/${id}`, { withCredentials: true });
  }

  // --- MÉTODOS SOLICITUDES ---

  getEstadosSolicitud(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/config/estados-solicitud`, { withCredentials: true });
  }
  crearEstadoSolicitud(estado: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/config/estados-solicitud`, estado, { withCredentials: true });
  }
  eliminarEstadoSolicitud(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/config/estados-solicitud/${id}`, { withCredentials: true });
  }

  // --- MÉTODOS DISPONIBILIDAD ---

  getDisponibilidad(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/config/disponibilidad`, { withCredentials: true });
  }
  crearDisponibilidad(estado: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/config/disponibilidad`, estado, { withCredentials: true });
  }
  eliminarDisponibilidad(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/config/disponibilidad/${id}`, { withCredentials: true });
  }

  // ---- MÉTODOS DE PRODUCTO ----
  getEstadosProducto(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/config/estados-producto`, { withCredentials: true });
  }
  crearEstadoProducto(estado: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/config/estados-producto`, estado, { withCredentials: true });
  }
  eliminarEstadoProducto(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/config/estados-producto/${id}`, { withCredentials: true });
  }

  // ---- MODERACIÓN Y CONTACTO ----

  getDonacionesPendientes(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/moderacion/donaciones-pendientes`, { withCredentials: true });
  }

  getSolicitudesPendientes(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/moderacion/solicitudes-pendientes`, { withCredentials: true });
  }

  getMensajesContacto(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/contacto/todos`, { withCredentials: true });
  }

  aprobarDonacion(id: number): Observable<any> {
    return this.http.put(`${this.baseUrl}/moderacion/donaciones/${id}/aprobar`, {}, { withCredentials: true });
  }

  aprobarSolicitud(id: number): Observable<any> {
    return this.http.put(`${this.baseUrl}/moderacion/solicitudes/${id}/aprobar`, {}, { withCredentials: true });
  }

  rechazarSolicitud(id: number): Observable<any> {
    return this.http.put(`${this.baseUrl}/moderacion/solicitudes/${id}/rechazar`, {}, { withCredentials: true });
  }

  rechazarDonacion(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/moderacion/donaciones/${id}/rechazar`, { withCredentials: true });
  }

  eliminarMensaje(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/moderacion/mensajes/${id}/eliminar`, { withCredentials: true });
  }

  getSolicitudesAprobadas(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/moderacion/solicitudes-aprobadas`, { withCredentials: true });
  }

  getDonacionesEnCurso(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/moderacion/donaciones-en-curso`, { withCredentials: true });
  }

  entregarSolicitud(id: number): Observable<any> {
    return this.http.put(`${this.baseUrl}/moderacion/solicitudes/${id}/entregar`, {}, { withCredentials: true });
  }

  recibirDonacion(id: number): Observable<any> {
    return this.http.put(`${this.baseUrl}/moderacion/donaciones/${id}/recibir`, {}, { withCredentials: true });
  }

  procesarDonacion(id: number): Observable<any> {
    return this.http.put(`${this.baseUrl}/moderacion/donaciones/${id}/procesar`, {}, { withCredentials: true });
  }

  getHistorialSolicitudes(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/moderacion/solicitudes-historial`, { withCredentials: true });
  }

  getHistorialDonaciones(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/moderacion/donaciones-historial`, { withCredentials: true });
  }
}