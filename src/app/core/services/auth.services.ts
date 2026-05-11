import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);
  private baseUrl = environment.apiUrl;

  login(credenciales: {
    correo: string;
    contrasenia: string;
  }): Observable<any> {
    const body = {
      email: credenciales.correo,
      password: credenciales.contrasenia,
    };

    return this.http
      .post<any>(`${this.baseUrl}/usuario/login`, body, {
        withCredentials: true,
      })
      .pipe(
        tap((respuesta) => {
          if (respuesta && respuesta.message === 'Login exitoso') {
            localStorage.setItem('usuario', JSON.stringify(respuesta));
          }
        }),
      );
  }

  logout(): void {
    localStorage.removeItem('usuario');
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('usuario');
  }

  getUsuarioActual() {
  if (typeof window !== 'undefined') {
    const userJson = localStorage.getItem('usuario');
    if (userJson) {
      const objeto = JSON.parse(userJson);
      // Log de consola en caso de que haya que revisar qué datos recogemos
      console.log("Datos recuperados del storage:", objeto); 
      return objeto;
    }
  }
  return null;
}
}
