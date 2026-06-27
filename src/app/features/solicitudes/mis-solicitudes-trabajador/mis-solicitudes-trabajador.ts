import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SolicitudServicio } from '../../../core/models/solicitud-servicio.model';
import { SolicitudServicioService } from '../../../core/services/solicitud-servicio.service';

@Component({
  selector: 'app-mis-solicitudes-trabajador',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './mis-solicitudes-trabajador.html',
  styleUrl: './mis-solicitudes-trabajador.css',
})
export class MisSolicitudesTrabajador implements OnInit {
  solicitudes: SolicitudServicio[] = [];

  constructor(
    private solicitudService: SolicitudServicioService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.cargarSolicitudes();
  }

  cargarSolicitudes(): void {
    this.solicitudService.obtenerMisSolicitudesTrabajador().subscribe({
      next: (solicitudes) => {
        this.solicitudes = solicitudes.sort(
          (a, b) => new Date(b.fechaSolicitud).getTime() - new Date(a.fechaSolicitud).getTime(),
        );
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error(error);
      },
    });
  }

  aceptarSolicitud(id: number): void {
    this.cambiarEstado(id, 'ACEPTADA');
  }

  rechazarSolicitud(id: number): void {
    this.cambiarEstado(id, 'RECHAZADA');
  }

  finalizarSolicitud(id: number): void {
    this.cambiarEstado(id, 'FINALIZADA');
  }

  private cambiarEstado(
    solicitudId: number,
    estado: 'ACEPTADA' | 'RECHAZADA' | 'FINALIZADA',
  ): void {
    this.solicitudService.cambiarEstado(solicitudId, estado).subscribe({
      next: () => {
        this.cargarSolicitudes();
      },
      error: (error) => {
        console.error(error);
        alert('No se pudo actualizar la solicitud');
      },
    });
  }

  abrirWhatsapp(telefono: string): void {
    const numero = telefono.replace(/\D/g, '');

    window.open(`https://wa.me/52${numero}`, '_blank');
  }
}
