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

  getImpactoGlobal(): Observable<number> {
    return this.http.get<number>(`${this.baseUrl}/estadisticas/impacto-global`);
  }

  getEquiposEntregados(): Observable<number> {
    return this.http.get<number>(`${this.baseUrl}/solicitudes/entregadas/count`);
  }

  getAlertasStock(): Observable<any[]> { 
    return this.http.get<any[]>(`${this.baseUrl}/productos/alertas-stock`);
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
}