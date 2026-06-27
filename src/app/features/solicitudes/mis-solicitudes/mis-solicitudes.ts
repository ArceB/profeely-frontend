import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { SolicitudServicio } from '../../../core/models/solicitud-servicio.model';
import { SolicitudServicioService } from '../../../core/services/solicitud-servicio.service';

@Component({
  selector: 'app-mis-solicitudes',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './mis-solicitudes.html',
  styleUrl: './mis-solicitudes.css',
})
export class MisSolicitudes implements OnInit {
  solicitudes: SolicitudServicio[] = [];

  cargando = true;

  constructor(
    private solicitudService: SolicitudServicioService,
    private cdr: ChangeDetectorRef,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.cargarSolicitudes();
  }

  cargarSolicitudes(): void {
    this.solicitudService.obtenerMisSolicitudes().subscribe({
      next: (data) => {
        this.solicitudes = data.sort(
          (a, b) => new Date(b.fechaSolicitud).getTime() - new Date(a.fechaSolicitud).getTime(),
        );

        this.cargando = false;

        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error(error);
        this.cargando = false;
      },
    });
  }
  irPerfilTrabajador(trabajadorId: number): void {
    this.router.navigate(['/trabajadores', trabajadorId]);
  }

  abrirWhatsapp(telefono: string): void {
    const numero = telefono.replace(/\D/g, '');

    window.open(
      `https://wa.me/52${numero}`,
      '_blank'
    );
  }
}