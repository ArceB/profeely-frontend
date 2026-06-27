import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { CommonModule } from '@angular/common';

import { AuthService } from '../../../core/services/auth.service';
import { TrabajadorService } from '../../../core/services/trabajador.service';

import { Trabajador } from '../../../core/models/trabajador.model';
import { UsuarioService } from '../../../core/services/usuario.service';
import { SolicitudServicioService } from '../../../core/services/solicitud-servicio.service';
import { SolicitudServicio } from '../../../core/models/solicitud-servicio.model';

import { Calificacion } from '../../../core/models/calificacion.model';
import { CalificacionService } from '../../../core/services/calificacion.service';

@Component({
  selector: 'app-dashboard-trabajador',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard-trabajador.html',
  styleUrl: './dashboard-trabajador.css',
})
export class DashboardTrabajador implements OnInit {
  private authService = inject(AuthService);
  private trabajadorService = inject(TrabajadorService);
  private router = inject(Router);

  private usuarioService = inject(UsuarioService);

  private solicitudService = inject(SolicitudServicioService);

  private calificacionService = inject(CalificacionService);

  calificacionesRecientes: Calificacion[] = [];

  solicitudesRecientes: SolicitudServicio[] = [];

  trabajador?: Trabajador;

  constructor(private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.cargarTrabajador();
    this.cargarSolicitudesRecientes();
  }

  private cargarTrabajador(): void {
    const usuario = this.authService.usuario();

    console.log('Usuario actual:', usuario);

    if (!usuario) {
      return;
    }

    this.trabajadorService.obtenerPorUsuario(usuario.id).subscribe({
      next: (trabajador) => {
        this.trabajador = trabajador;

        this.cargarResenasRecientes();

        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error(error);
      },
    });
  }

  private cargarSolicitudesRecientes(): void {
    this.solicitudService.obtenerMisSolicitudesTrabajador().subscribe({
      next: (solicitudes) => {
        this.solicitudesRecientes = solicitudes
          .sort(
            (a, b) => new Date(b.fechaSolicitud).getTime() - new Date(a.fechaSolicitud).getTime(),
          )
          .slice(0, 2);

        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error(error);
      },
    });
  }

  porcentajePerfil(): number {
    let total = 4;
    let completados = 0;

    if (this.trabajador?.fotoPerfil) {
      completados++;
    }

    if (this.trabajador?.descripcion) {
      completados++;
    }

    if (this.trabajador?.especialidades?.length) {
      completados++;
    }

    if (this.trabajador?.verificado) {
      completados++;
    }

    return (completados / total) * 100;
  }

  verPerfil(): void {
    console.log('Click en ver perfil', this.trabajador);

    if (!this.trabajador) {
      return;
    }

    this.router.navigate(['/trabajadores', this.trabajador.id]);
  }
  completarPerfil() {
    this.router.navigate(['/completar-perfil']);
  }

  seleccionarFoto(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (!input.files || input.files.length === 0) {
      return;
    }

    const archivo = input.files[0];

    this.usuarioService.subirFotoPerfil(archivo).subscribe({
      next: () => {
        //alert('Foto de perfil actualizada');
        this.cargarTrabajador();
      },
      error: (error) => {
        console.error(error);
        //alert('No se pudo actualizar la foto');
      },
    });
  }

  irMiPortafolio(): void {
    this.router.navigate(['/mi-portafolio']);
  }

  verTodasSolicitudes(): void {
    this.router.navigate(['/mis-solicitudes-trabajador']);
  }

  private cargarResenasRecientes(): void {
    if (!this.trabajador) {
      return;
    }

    this.calificacionService.obtenerCalificacionesPorTrabajador(this.trabajador.id).subscribe({
      next: (calificaciones) => {
        this.calificacionesRecientes = calificaciones
          .sort(
            (a, b) =>
              new Date(b.fechaCalificacion).getTime() - new Date(a.fechaCalificacion).getTime(),
          )
          .slice(0, 2);

        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error(error);
      },
    });
  }

  verTodasResenas(): void {
    if (!this.trabajador) {
      return;
    }

    this.router.navigate(['/trabajadores', this.trabajador.id], {
      queryParams: {
        tab: 'opiniones',
      },
    });
  }
}
