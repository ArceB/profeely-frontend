import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Router } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';
import { LoginRequest } from '../../../core/models/login-request.model';

@Component({
  selector: 'app-login',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  email = '';
  password = '';
  errorMsg = '';
  cargando = false;
  mostrarPassword = false;

  constructor(
    private authService: AuthService,
    private router: Router,
  ) {}

  login(): void {
    this.errorMsg = '';

    if (!this.email || !this.password) {
      this.errorMsg = 'Por favor ingresa tu correo y contraseña.';
      this.ocultarErrorDespues();
      return;
    }

    this.cargando = true;

    const request: LoginRequest = {
      email: this.email,
      password: this.password,
    };

    this.authService.login(request).subscribe({
      next: (response) => {
        localStorage.setItem('token', response.token);

        this.authService.obtenerUsuarioActual().subscribe({
          next: (usuario) => {
            this.authService.setUsuario(usuario);
            this.redirigirSegunRol(usuario.rol);
          },
          error: () => {
            this.cargando = false;
            this.errorMsg = 'No se pudo obtener la información del usuario.';
            this.ocultarErrorDespues();
          },
        });
      },
      error: () => {
        this.cargando = false;
        this.errorMsg = 'Correo o contraseña incorrectos.';
        this.ocultarErrorDespues();
      },
    });
  }

  private ocultarErrorDespues(): void {
    setTimeout(() => {
      this.errorMsg = '';
    }, 4000);
  }

  private redirigirSegunRol(rol: string): void {
    switch (rol) {
      case 'CLIENTE':
        this.router.navigate(['/']);
        break;

      case 'EMPRESA':
        this.router.navigate(['/']);
        break;

      case 'TRABAJADOR':
        this.router.navigate(['/']);
        break;

      case 'ADMIN':
        this.router.navigate(['/admin']);
        break;

      default:
        this.router.navigate(['/']);
    }
  }
}
