import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';
import { RegisterRequest } from '../../../core/models/register-request.model';

@Component({
  selector: 'app-registro',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './registro.html',
  styleUrl: './registro.css',
})
export class Registro {
  nombre = '';
  apellido = '';
  email = '';
  telefono = '';

  password = '';
  confirmarPassword = '';

  rol = '';

  errorMsg = '';
  cargando = false;

  mostrarPassword = false;
  mostrarConfirmarPassword = false;

  constructor(
    private authService: AuthService,
    private router: Router,
  ) {}

  seleccionarRol(rol: string): void {
    this.rol = rol;
  }

  registrar(): void {
    this.errorMsg = '';

    if (
      !this.nombre ||
      !this.apellido ||
      !this.email ||
      !this.telefono ||
      !this.password ||
      !this.confirmarPassword ||
      !this.rol
    ) {
      this.errorMsg = 'Completa todos los campos.';
      this.ocultarErrorDespues();
      return;
    }

    if (this.password !== this.confirmarPassword) {
      this.errorMsg = 'Las contraseñas no coinciden.';
      this.ocultarErrorDespues();
      return;
    }

    this.cargando = true;

    const request: RegisterRequest = {
      nombre: this.nombre,
      apellido: this.apellido,
      email: this.email,
      telefono: this.telefono,
      password: this.password,
      rol: this.rol,
    };

    this.authService.register(request).subscribe({
      next: (response) => {
        localStorage.setItem('token', response.token);

        this.authService.obtenerUsuarioActual().subscribe({
          next: (usuario) => {
            this.authService.setUsuario(usuario);

            this.redirigirSegunRol();
          },
          error: () => {
            this.cargando = false;
            this.errorMsg = 'No se pudo obtener la información del usuario.';
          },
        });
      },
      error: (error) => {
        this.cargando = false;

        if (error.error?.message) {
          this.errorMsg = error.error.message;
        } else {
          this.errorMsg = 'No se pudo crear la cuenta.';
        }

        this.ocultarErrorDespues();
      },
    });
  }

  private redirigirSegunRol(): void {
    switch (this.rol) {
      case 'CLIENTE':
        this.router.navigate(['/']);
        break;

      case 'EMPRESA':
        this.router.navigate(['/completar-perfil/empresa']);
        break;

      case 'TRABAJADOR':
        this.router.navigate(['/completar-perfil/trabajador']);
        break;
    }
  }

  private ocultarErrorDespues(): void {
    setTimeout(() => {
      this.errorMsg = '';
    }, 4000);
  }
}
