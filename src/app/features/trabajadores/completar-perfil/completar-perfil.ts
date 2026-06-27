import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

import { Observable } from 'rxjs'
  ;
import { AuthService } from '../../../core/services/auth.service';
import { TrabajadorService } from '../../../core/services/trabajador.service';
import { AlcaldiaService } from '../../../core/services/alcaldia.service';
import { Router } from '@angular/router';
import { Trabajador } from '../../../core/models/trabajador.model';
import { Alcaldia } from '../../../core/models/alcaldia.model';
import { TrabajadorRequest } from '../../../core/models/trabajador-request.model';
import { UsuarioService } from '../../../core/services/usuario.service';
import { Especialidad } from '../../../core/models/especialidad.model';
import { EspecialidadService } from '../../../core/services/especialidad.service';
import { TrabajadorEspecialidadService } from '../../../core/services/trabajador-especialidad.service';

@Component({
  selector: 'app-completar-perfil',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './completar-perfil.html',
  styleUrl: './completar-perfil.css',
})
export class CompletarPerfil implements OnInit {
  private authService = inject(AuthService);
  private trabajadorService = inject(TrabajadorService);
  private alcaldiaService = inject(AlcaldiaService);
  private usuarioService = inject(UsuarioService);
  private router = inject(Router);
  private especialidadService = inject(EspecialidadService);
  private trabajadorEspecialidadService = inject(TrabajadorEspecialidadService);

  constructor(private cdr: ChangeDetectorRef) {}

  especialidades: Especialidad[] = [];
  especialidadesSeleccionadas: number[] = [];

  trabajador?: Trabajador;

  descripcion = '';
  aniosExperiencia = 0;
  alcaldiaId = 0;

  alcaldias: Alcaldia[] = [];

  cargando = false;

  archivoSeleccionado?: File;

  nombre = '';
  apellido = '';
  telefono = '';
  email = '';

  ngOnInit(): void {
    this.cargarAlcaldias();
    this.cargarTrabajador();
    this.cargarEspecialidades();
  }

  private cargarEspecialidades(): void {
    this.especialidadService.obtenerEspecialidades().subscribe({
      next: (data) => {
        this.especialidades = data;
      },
      error: (error) => {
        console.error('Error al cargar especialidades', error);
      },
    });
  }

  cargarAlcaldias(): void {
    this.alcaldiaService.obtenerAlcaldias().subscribe({
      next: (data) => {
        this.alcaldias = data;
        this.cdr.detectChanges();
      },
    });
  }

  cargarTrabajador(): void {
    const usuario = this.authService.usuario();

    if (!usuario) {
      return;
    }

    this.trabajadorService.obtenerPorUsuario(usuario.id).subscribe({
      next: (trabajador) => {
        const usuario = this.authService.usuario();

        if (usuario) {
          this.nombre = usuario.nombre;
          this.apellido = usuario.apellido;
          this.email = usuario.email;
          this.telefono = usuario.telefono ?? '';
        }

        this.trabajador = trabajador;

        this.descripcion = trabajador.descripcion ?? '';

        this.aniosExperiencia = trabajador.aniosExperiencia ?? 0;

        this.alcaldiaId = trabajador.alcaldiaId;

        this.especialidadesSeleccionadas = trabajador.especialidades.map((e) => e.id);

        this.cdr.detectChanges();
      },
    });
  }

  guardar(): void {
    if (!this.trabajador) {
      return;
    }

    this.cargando = true;

    const usuarioRequest = {
      nombre: this.nombre,
      apellido: this.apellido,
      telefono: this.telefono,
    };

    const trabajadorRequest: TrabajadorRequest = {
      usuarioId: this.trabajador.usuarioId,
      descripcion: this.descripcion,
      aniosExperiencia: this.aniosExperiencia,
      alcaldiaId: this.alcaldiaId,
    };

    this.usuarioService.actualizarMiPerfil(usuarioRequest).subscribe({
      next: () => {
        const usuarioActual = this.authService.getUsuario();

        if (usuarioActual) {
          this.authService.setUsuario({
            ...usuarioActual,
            nombre: this.nombre,
            apellido: this.apellido,
            telefono: this.telefono,
          });
        }


        this.trabajadorService
          .actualizarTrabajador(this.trabajador!.id, trabajadorRequest)
          .subscribe({
            next: () => {
              this.trabajadorEspecialidadService
                .actualizarEspecialidades(this.trabajador!.id, this.especialidadesSeleccionadas)
                .subscribe({
                  next: () => {
                    this.cargando = false;
                    this.router.navigate(['/']);
                  },
                  error: (error) => {
                    console.error('Error al actualizar especialidades', error);
                    this.cargando = false;
                  },
                });
            },
            error: (error) => {
              console.error('Error al actualizar trabajador', error);
              this.cargando = false;
            },
          });
      },
      error: (error) => {
        console.error('Error al actualizar usuario', error);
        this.cargando = false;
      },
    });
  }

  seleccionarArchivo(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (input.files && input.files.length > 0) {
      this.archivoSeleccionado = input.files[0];
    }
  }

  seleccionarFoto(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (!input.files?.length) {
      return;
    }

    const archivo = input.files[0];

    this.usuarioService.subirFotoPerfil(archivo).subscribe({
      next: () => {
        this.cargarTrabajador();
      },
      error: (error) => {
        console.error(error);
        alert('No se pudo actualizar la foto');
      },
    });
  }

  toggleEspecialidad(id: number): void {
    const index = this.especialidadesSeleccionadas.indexOf(id);

    if (index >= 0) {
      this.especialidadesSeleccionadas.splice(index, 1);
    } else {
      this.especialidadesSeleccionadas.push(id);
    }
  }
}
