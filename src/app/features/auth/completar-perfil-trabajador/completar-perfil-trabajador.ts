import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';
import { TrabajadorService } from '../../../core/services/trabajador.service';
import { AlcaldiaService } from '../../../core/services/alcaldia.service';

import { Alcaldia } from '../../../core/models/alcaldia.model';
import { TrabajadorRequest } from '../../../core/models/trabajador-request.model';

@Component({
  selector: 'app-completar-perfil-trabajador',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './completar-perfil-trabajador.html',
  styleUrl: './completar-perfil-trabajador.css',
})
export class CompletarPerfilTrabajador implements OnInit {
  descripcion = '';
  aniosExperiencia = 0;
  alcaldiaId = 0;

  alcaldias: Alcaldia[] = [];

  cargando = false;
  errorMsg = '';

  private usuarioId = 0;

  constructor(
    private authService: AuthService,
    private trabajadorService: TrabajadorService,
    private alcaldiaService: AlcaldiaService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    const usuario = this.authService.getUsuario();

    if (!usuario) {
      this.router.navigate(['/login']);
      return;
    }

    this.usuarioId = usuario.id;

    this.cargarAlcaldias();
  }

  cargarAlcaldias(): void {
    this.alcaldiaService.obtenerAlcaldias().subscribe({
      next: (alcaldias) => {
        this.alcaldias = alcaldias;
      },
      error: () => {
        this.errorMsg = 'No se pudieron cargar las alcaldías.';
      },
    });
  }

  guardar(): void {
    this.errorMsg = '';

    if (!this.alcaldiaId) {
      this.errorMsg = 'Selecciona una alcaldía.';
      return;
    }

    const request: TrabajadorRequest = {
      usuarioId: this.usuarioId,
      descripcion: this.descripcion,
      aniosExperiencia: this.aniosExperiencia,
      alcaldiaId: this.alcaldiaId,
    };

    this.cargando = true;

    this.trabajadorService.crearTrabajador(request).subscribe({
      next: () => {
        this.router.navigate(['/completar-perfil/trabajador/especialidades']);
      },
      error: (error) => {
        this.cargando = false;

        if (error.error) {
          this.errorMsg = Object.values(error.error).join('\n');
        } else {
          this.errorMsg = 'No se pudo completar el perfil.';
        }
      },
    });
  }
}
