import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.services';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss' 
})
export class LoginComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  loginForm!: FormGroup;
  mensajeError: string = '';
  cargando: boolean = false;

  ngOnInit(): void {
    this.loginForm = this.fb.group({
      correo: ['', [Validators.required, Validators.email]],
      contrasenia: ['', [Validators.required, Validators.minLength(4)]]
    });
  }

  iniciarSesion(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.cargando = true;
    this.mensajeError = '';

    this.authService.login(this.loginForm.value).subscribe({
      next: () => {
        // Si entra con éxito redirigimos al panel de inventario
        this.router.navigate(['/admin/inventario']);
      },
      error: (err) => {
        this.cargando = false;
        // Mostramos un error si las credenciales son incorrectas
        this.mensajeError = 'Correo o contraseña incorrectos. Por favor, inténtalo de nuevo.';
        console.error('Error en login:', err);
      }
    });
  }
}