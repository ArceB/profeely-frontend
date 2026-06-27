import { Component, computed, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

import { AuthService } from '../../../core/services/auth.service';

import { Especialidad } from '../../../core/models/especialidad.model';
import { Alcaldia } from '../../../core/models/alcaldia.model';

import { EspecialidadService } from '../../../core/services/especialidad.service';
import { AlcaldiaService } from '../../../core/services/alcaldia.service';
import { TrabajadorService } from '../../../core/services/trabajador.service';
import { PortafolioService } from '../../../core/services/portafolio.service';
import { Header } from '../../../shared/components/header/header';

@Component({
  selector: 'app-landing-public',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './landing-public.html',
  styleUrl: './landing-public.css',
})
export class LandingPublic implements OnInit {
  especialidades: Especialidad[] = [];
  alcaldias: Alcaldia[] = [];

  especialidadSeleccionada: number | '' = '';
  alcaldiaSeleccionada: number | '' = '';

  activeFaq: number | null = null;

  constructor(private cdr: ChangeDetectorRef) {}

  private authService = inject(AuthService);
  private especialidadService = inject(EspecialidadService);
  private alcaldiaService = inject(AlcaldiaService);
  private router = inject(Router);

  usuario = this.authService.usuario;

  esClienteOEmpresa = computed(() => {
    const usuario = this.usuario();

    return usuario?.rol === 'CLIENTE' || usuario?.rol === 'EMPRESA';
  });

  esTrabajador = computed(() => {
    return this.usuario()?.rol === 'TRABAJADOR';
  });

  ngOnInit(): void {
    this.cargarEspecialidades();
    this.cargarAlcaldias();

    console.log(this.usuario());
    console.log(this.esClienteOEmpresa());
  }

  private cargarEspecialidades(): void {
    this.especialidadService.obtenerEspecialidades().subscribe({
      next: (data) => {
        this.especialidades = data;
        this.cdr.detectChanges();
        console.log(this.especialidades);
      },
      error: (error) => {
        console.error(error);
      },
    });
  }

  private cargarAlcaldias(): void {
    this.alcaldiaService.obtenerAlcaldias().subscribe({
      next: (data) => {
        this.alcaldias = data;
        this.cdr.detectChanges();
        console.log(this.alcaldias);
      },
      error: (error) => {
        console.error(error);
      },
    });
  }

  buscar(): void {
    this.router.navigate(['/trabajadores'], {
      queryParams: {
        especialidad: this.especialidadSeleccionada || null,
        alcaldia: this.alcaldiaSeleccionada || null,
      },
    });
  }

  toggleFaq(index: number): void {
    this.activeFaq = this.activeFaq === index ? null : index;
  }

  buscarLanding(): void {
    if (!this.usuario()) {
      this.router.navigate(['/login']);

      return;
    }

    this.buscar();
  }
}
