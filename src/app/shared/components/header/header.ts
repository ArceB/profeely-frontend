import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { NgIf, NgFor } from '@angular/common';
import { Router, RouterLink, NavigationEnd } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { filter } from 'rxjs/operators';

import { AuthService } from '../../../core/services/auth.service';
import { EspecialidadService } from '../../../core/services/especialidad.service';
import { AlcaldiaService } from '../../../core/services/alcaldia.service';
import { Especialidad } from '../../../core/models/especialidad.model';
import { Alcaldia } from '../../../core/models/alcaldia.model';

@Component({
  selector: 'app-header',
  imports: [NgIf, NgFor, RouterLink, FormsModule],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);
  private especialidadService = inject(EspecialidadService);
  private alcaldiaService = inject(AlcaldiaService);

  usuario = this.authService.usuario;

  // Buscador
  especialidades: Especialidad[] = [];
  alcaldias: Alcaldia[] = [];
  especialidadSeleccionada: number | '' = '';
  alcaldiaSeleccionada: number | '' = '';

  // Ocultar buscador en la landing
  esLanding = false;

  constructor(private cdr: ChangeDetectorRef) {}

  get esTrabajador(): boolean {
    return this.usuario()?.rol === 'TRABAJADOR';
  }

  get esCliente(): boolean {
    return this.usuario()?.rol === 'CLIENTE';
  }

  get esEmpresa(): boolean {
    return this.usuario()?.rol === 'EMPRESA';
  }

  ngOnInit(): void {
    // Detectar ruta actual y actualizar en cada navegación
    this.esLanding = this.router.url === '/' || this.router.url === '';

    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        this.esLanding = event.urlAfterRedirects === '/' || event.urlAfterRedirects === '';
      });

    // Cargar datos del buscador solo si es cliente o empresa
    if (this.esCliente || this.esEmpresa) {
      this.cargarEspecialidades();
      this.cargarAlcaldias();
    }
  }

  private cargarEspecialidades(): void {
    this.especialidadService.obtenerEspecialidades().subscribe({
      next: (data) => {
        this.especialidades = data;
        this.cdr.detectChanges();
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

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/']);
  }

  menuCuentaAbierto = false;

  toggleMenuCuenta(): void {
    this.menuCuentaAbierto = !this.menuCuentaAbierto;
  }

  irConfiguracion(): void {
    this.menuCuentaAbierto = false;
    if (this.esTrabajador) {
      this.router.navigate(['/completar-perfil']);
    }
  }

  irMisSolicitudes(): void {
    this.menuCuentaAbierto = false;
    if (this.esTrabajador) {
      this.router.navigate(['/mis-solicitudes-trabajador']);
      return;
    }
    this.router.navigate(['/mis-solicitudes']);
  }

  irFavoritos(): void {
    this.menuCuentaAbierto = false;
    this.router.navigate(['/especialistas-guardados']);
  }
}