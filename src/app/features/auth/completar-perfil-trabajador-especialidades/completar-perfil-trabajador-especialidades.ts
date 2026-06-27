import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { Especialidad } from '../../../core/models/especialidad.model';
import { EspecialidadService } from '../../../core/services/especialidad.service';
import { TrabajadorService } from '../../../core/services/trabajador.service';
import { TrabajadorEspecialidadService } from '../../../core/services/trabajador-especialidad.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-completar-perfil-trabajador-especialidades',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './completar-perfil-trabajador-especialidades.html',
  styleUrl: './completar-perfil-trabajador-especialidades.css',
})
export class CompletarPerfilTrabajadorEspecialidades implements OnInit {
  especialidades: Especialidad[] = [];

  seleccionadas: number[] = [];

  cargando = false;
  errorMsg = '';

  constructor(
    private especialidadService: EspecialidadService,
    private trabajadorService: TrabajadorService,
    private trabajadorEspecialidadService: TrabajadorEspecialidadService,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.cargarEspecialidades();
  }

  cargarEspecialidades(): void {
    this.especialidadService.obtenerEspecialidades().subscribe({
      next: (data) => {
        console.log('Especialidades:', data);
        this.especialidades = data;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error(error);
        this.errorMsg = 'No se pudieron cargar las especialidades.';
      },
    });
  }

  toggleEspecialidad(id: number): void {
    const existe = this.seleccionadas.includes(id);

    if (existe) {
      this.seleccionadas = this.seleccionadas.filter((x) => x !== id);
    } else {
      this.seleccionadas.push(id);
    }
  }

  estaSeleccionada(id: number): boolean {
    return this.seleccionadas.includes(id);
  }

  guardar(): void {
    if (this.seleccionadas.length === 0) {
      this.errorMsg = 'Selecciona al menos una especialidad.';
      return;
    }

    const usuario = this.authService.getUsuario();

    if (!usuario) {
      this.router.navigate(['/login']);
      return;
    }

    this.cargando = true;

    this.trabajadorService.obtenerPorUsuario(usuario.id).subscribe({
      next: (trabajador) => {
        const trabajadorId = trabajador.id;

        let pendientes = this.seleccionadas.length;

        this.seleccionadas.forEach((especialidadId) => {
          this.trabajadorEspecialidadService
            .crearRelacion({
              trabajadorId,
              especialidadId,
            })
            .subscribe({
              next: () => {
                pendientes--;

                if (pendientes === 0) {
                  this.authService.obtenerUsuarioActual().subscribe(() => {
                    this.router.navigate(['/']);
                  });
                }
              },
              error: () => {
                this.cargando = false;
                this.errorMsg = 'No se pudieron guardar las especialidades.';
              },
            });
        });
      },
      error: () => {
        this.cargando = false;
        this.errorMsg = 'No se pudo obtener el trabajador.';
      },
    });
  }
}
