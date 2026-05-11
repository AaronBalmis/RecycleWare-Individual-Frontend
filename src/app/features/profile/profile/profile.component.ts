import { Component, OnInit, inject } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.services';
import { ApiService } from '../../../core/services/api.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss',
})
export class ProfileComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private apiService = inject(ApiService);
  private router = inject(Router);

  perfilForm!: FormGroup;
  passwordForm!: FormGroup;
  emailOriginal: string = '';
  cargando: boolean = false;
  mensajeExito: string = '';

  ngOnInit(): void {
  this.perfilForm = this.fb.group({
    nombre: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    telefono: ['', [Validators.required, Validators.pattern('^[0-9]{9,12}$')]]
  });

  this.passwordForm = this.fb.group({
    currentPassword: ['', [Validators.required]],
    newPassword: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', [Validators.required]]
  }, { validators: this.passwordMatchValidator });

  if (typeof window !== 'undefined') {
    const respuestaLogin = this.authService.getUsuarioActual();
    
  
    const admin = respuestaLogin?.usuario; 

    if (admin) {
      this.emailOriginal = admin.correo || '';

      
      this.perfilForm.patchValue({
        nombre: admin.nombre,
        email: admin.correo,   
        telefono: admin.telefono
      });
    }
  }
}

  private initFormularios() {
    this.perfilForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      telefono: [
        '',
        [Validators.required, Validators.pattern('^[0-9]{9,12}$')],
      ],
    });

    this.passwordForm = this.fb.group(
      {
        currentPassword: ['', [Validators.required]],
        newPassword: ['', [Validators.required, Validators.minLength(8)]],
        confirmPassword: ['', [Validators.required]],
      },
      { validators: this.passwordMatchValidator },
    );
  }

  passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('newPassword');
    const confirm = control.get('confirmPassword');
    return password && confirm && password.value !== confirm.value
      ? { passwordMismatch: true }
      : null;
  }

  cambiarPassword(): void {
    if (this.passwordForm.invalid) return;

    this.cargando = true;
    this.apiService.cambiarPassword(this.passwordForm.value).subscribe({
      next: () => {
        this.mensajeExito = 'Contraseña actualizada correctamente.';
        this.passwordForm.reset();
        this.cargando = false;
      },
      error: (err) => {
        this.cargando = false;
        console.error('Error al cambiar contraseña', err);
      },
    });
  }
  guardarCambios(): void {
  if (this.perfilForm.invalid) return;

  this.cargando = true;
  const nuevosDatos = this.perfilForm.value;

  this.apiService.actualizarUsuario(nuevosDatos).subscribe({
    next: () => {
      if (nuevosDatos.email !== this.emailOriginal) {
        this.authService.logout();
        this.router.navigate(['/login']);
      } else {
        this.mensajeExito = 'Perfil actualizado correctamente.';
        this.cargando = false;
        
        const sesionActual = this.authService.getUsuarioActual();
        sesionActual.usuario = { 
          ...sesionActual.usuario, 
          nombre: nuevosDatos.nombre,
          correo: nuevosDatos.email,
          telefono: nuevosDatos.telefono 
        };
        
        localStorage.setItem('usuario', JSON.stringify(sesionActual));
      }
    }
  });
}
}
