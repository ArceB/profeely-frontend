import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule, Router } from '@angular/router';

import { forkJoin } from 'rxjs';

import { TrabajadorService } from '../../../core/services/trabajador.service';
import { Trabajador } from '../../../core/models/trabajador.model';
import { Especialidad } from '../../../core/models/especialidad.model';
import { Alcaldia } from '../../../core/models/alcaldia.model';
import { EspecialidadService } from '../../../core/services/especialidad.service';
import { AlcaldiaService } from '../../../core/services/alcaldia.service';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-trabajadores-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './trabajadores-list.html',
  styleUrl: './trabajadores-list.css',
})
export class TrabajadoresList implements OnInit {
  trabajadores: Trabajador[] = [];
  especialidades: Especialidad[] = [];
  alcaldias: Alcaldia[] = [];
  especialidadesDestacadas: Especialidad[] = [];
  alcaldiasDestacadas: Alcaldia[] = [];

  especialidadSeleccionada?: number;
  alcaldiaSeleccionada?: number;

  titulo = 'Trabajadores disponibles';
  subtitulo = '';

  mostrarModalEspecialidades = false;
  mostrarModalAlcaldias = false;

  mostrarSugerenciaEspecialidades = false;
  mostrarSugerenciaAlcaldias = false;

  especialidadesSugeridas: Especialidad[] = [];
  alcaldiasSugeridas: Alcaldia[] = [];

  constructor(
    private trabajadorService: TrabajadorService,
    private especialidadService: EspecialidadService,
    private alcaldiaService: AlcaldiaService,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {}
  private authService = inject(AuthService);

  usuario = this.authService.usuario;

  ngOnInit(): void {
    forkJoin({
      especialidades: this.especialidadService.obtenerEspecialidades(),
      alcaldias: this.alcaldiaService.obtenerAlcaldias(),
    }).subscribe({
      next: ({ especialidades, alcaldias }) => {
        this.especialidades = especialidades;
        this.alcaldias = alcaldias;
        this.especialidadesDestacadas = especialidades.slice(0, 3);
        this.alcaldiasDestacadas = alcaldias.slice(0, 3);

        // Solo hasta aquí nos suscribimos a los queryParams
        this.route.queryParams.subscribe((params) => {
          console.log('queryParams emitió:', params);

          const especialidad = params['especialidad'];
          const alcaldia = params['alcaldia'];

          this.especialidadSeleccionada = especialidad ? Number(especialidad) : undefined;
          this.alcaldiaSeleccionada = alcaldia ? Number(alcaldia) : undefined;

          if (especialidad || alcaldia) {
            this.buscarTrabajadores(this.especialidadSeleccionada, this.alcaldiaSeleccionada);
          } else {
            this.obtenerTodos();
          }
        });
      },
      error: (error) => console.error(error),
    });
  }

  abrirModalAlcaldias(): void {
    this.mostrarModalAlcaldias = true;
  }

  cerrarModalAlcaldias(): void {
    this.mostrarModalAlcaldias = false;
  }

  abrirModalEspecialidades(): void {
    this.mostrarModalEspecialidades = true;
  }

  cerrarModalEspecialidades(): void {
    this.mostrarModalEspecialidades = false;
  }

  seleccionarAlcaldia(alcaldiaId: number): void {
    this.router.navigate(['/trabajadores'], {
      queryParams: {
        especialidad: this.especialidadSeleccionada,
        alcaldia: alcaldiaId,
      },
    });
  }

  seleccionarEspecialidad(especialidadId: number): void {
    this.router.navigate(['/trabajadores'], {
      queryParams: {
        especialidad: especialidadId,
        alcaldia: this.alcaldiaSeleccionada,
      },
    });
  }

  private obtenerTodos(): void {
    this.trabajadorService.obtenerTrabajadores().subscribe({
      next: (trabajadores) => {
        this.trabajadores = [...trabajadores];
        this.actualizarEncabezado();
      },
      error: (error) => {
        console.error(error);
      },
    });
  }

  private buscarTrabajadores(especialidadId?: number, alcaldiaId?: number): void {
    console.log('buscando con', especialidadId, alcaldiaId); // ← temporal
    this.trabajadorService.buscarTrabajadores(especialidadId, alcaldiaId).subscribe({
      next: (trabajadores) => {
        console.log('trabajadores recibidos', trabajadores.length);
        this.trabajadores = [...trabajadores];
        this.actualizarEncabezado();
      },
      error: (error) => {
        console.error(error);
      },
    });
  }

  getFotoPerfil(trabajador: any): string {
    if (!trabajador.fotoPerfil) {
      return 'assets/images/default-user.png';
    }

    return `assets/images/perfiles/${trabajador.fotoPerfil}`;
  }

  private actualizarEncabezado(): void {
    if (this.especialidadSeleccionada && this.especialidades.length === 0) return;
    if (this.alcaldiaSeleccionada && this.alcaldias.length === 0) return;

    this.mostrarSugerenciaAlcaldias = false;
    this.mostrarSugerenciaEspecialidades = false;

    if (this.especialidadSeleccionada && this.alcaldiaSeleccionada) {
      const especialidad = this.especialidades.find((e) => e.id === this.especialidadSeleccionada);
      const alcaldia = this.alcaldias.find((a) => a.id === this.alcaldiaSeleccionada);
      this.titulo = `${especialidad?.nombre} en ${alcaldia?.nombre}`;
      this.subtitulo = `${this.trabajadores.length} profesionales encontrados`;
    } else if (this.especialidadSeleccionada) {
      const especialidad = this.especialidades.find((e) => e.id === this.especialidadSeleccionada);
      this.titulo = especialidad?.nombre ?? 'Trabajadores';
      this.subtitulo = '¿En qué alcaldía necesitas el servicio?';
      this.mostrarSugerenciaAlcaldias = true;
    } else if (this.alcaldiaSeleccionada) {
      const alcaldia = this.alcaldias.find((a) => a.id === this.alcaldiaSeleccionada);
      this.titulo = `Trabajadores en ${alcaldia?.nombre}`;
      this.subtitulo = '¿Qué servicio necesitas?';
      this.mostrarSugerenciaEspecialidades = true;
    } else {
      this.titulo = 'Todos los trabajadores';
      this.subtitulo = '¿Qué servicio necesitas?';
      this.mostrarSugerenciaEspecialidades = true;
    }

    this.cdr.detectChanges(); // ← un solo lugar
  }

  buscar(): void {
    this.router.navigate(['/trabajadores'], {
      queryParams: {
        especialidad: this.especialidadSeleccionada || null,
        alcaldia: this.alcaldiaSeleccionada || null,
      },
    });
  }

  buscarLanding(): void {
    if (!this.usuario()) {
      this.router.navigate(['/login']);

      return;
    }

    this.buscar();
  }
}
