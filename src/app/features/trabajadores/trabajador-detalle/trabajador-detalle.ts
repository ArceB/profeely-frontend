import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';

import { Trabajador } from '../../../core/models/trabajador.model';
import { PortafolioConImagenes } from '../../../core/models/portafolio.model';
import { TrabajadorService } from '../../../core/services/trabajador.service';
import { PortafolioService } from '../../../core/services/portafolio.service';
import { SolicitudServicioService } from '../../../core/services/solicitud-servicio.service';
import { CalificacionService } from '../../../core/services/calificacion.service';
import { Calificacion } from '../../../core/models/calificacion.model';
import { AuthService } from '../../../core/services/auth.service';
import { Usuario } from '../../../core/models/usuario.model';
import { FavoritoService } from '../../../core/services/favorito.service';

@Component({
  selector: 'app-trabajador-detalle',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './trabajador-detalle.html',
  styleUrl: './trabajador-detalle.css',
})
export class TrabajadorDetalle implements OnInit {
  readonly iconosEspecialidades: Record<string, string> = {
    Plomería: '🚽',
    Electricidad: '💡',
    Carpintería: '🪑',
    Albañilería: '🧱',
    'Carpintería y ebanistería': '🪑',
    Herrería: '⛓️',
    'Vidrio y aluminio': '🪟',
    'Colocación de azulejos': '⬛',
    Pintura: '🎨',
    Jardinería: '🌳',
    Topografía: '🗺️',
    'Carpintería de obra negra': '🚪',
    Tablaroca: '⬜',
    'Yeso y pasta': '⚒️',
    'Fletes y mudanzas': '🚛',
    'Retiro de escombro': '🚚',
    Maquinaria: '🏗️',
    'Instalación hidráulica y sanitaria': '🚽',
    'Instalación eléctrica': '💡',
    'Instalación de gas': '🔥',
    'Instalación de aire acondicionado': '❄️',
    'Instalación CCTV (circuito cerrado de televisión)': '🚨',
    Otro: '🛠️',
  };

  private authService = inject(AuthService);
  private favoritoService = inject(FavoritoService);

  trabajador?: Trabajador;
  portafolios: PortafolioConImagenes[] = [];
  tabActivo = 'informacion';

  mostrarModalSolicitud = false;

  descripcionSolicitud = '';
  fechaDeseada = '';
  presupuesto?: number;

  enviandoSolicitud = false;

  successMsg = '';
  errorMsg = '';

  calificaciones: Calificacion[] = [];

  estrellasSeleccionadas = 0;
  comentarioCalificacion = '';

  enviandoCalificacion = false;

  mostrarModalCalificacion = false;

  esPropietarioPerfil = false;

  usuarioActual?: Usuario;

  modoEdicionCalificacion = false;
  calificacionEditandoId?: number;

  esFavorito = false;

  constructor(
    private route: ActivatedRoute,
    private trabajadorService: TrabajadorService,
    private portafolioService: PortafolioService,
    private solicitudService: SolicitudServicioService,
    private cdr: ChangeDetectorRef,
    private router: Router,
    private calificacionService: CalificacionService,
  ) {}

  ngOnInit(): void {
    this.usuarioActual = this.authService.usuario();

    this.route.paramMap.subscribe((params) => {
      const id = Number(params.get('id'));

      if (id) {
        this.cargarTrabajador(id);
        this.cargarPortafolios(id);
        this.cargarCalificaciones(id);
      }
    });

    this.route.queryParamMap.subscribe((params) => {
      this.tabActivo = params.get('tab') || 'informacion';
    });
  }

  private cargarTrabajador(id: number): void {
    this.trabajadorService.obtenerTrabajador(id).subscribe({
      next: (trabajador) => {
        this.trabajador = trabajador;

        const usuario = this.authService.usuario();

        this.esPropietarioPerfil = usuario?.id === trabajador.usuarioId;

        if (usuario && (usuario.rol === 'CLIENTE' || usuario.rol === 'EMPRESA')) {
          this.favoritoService.esFavorito(trabajador.id).subscribe({
            next: (esFavorito) => {
              this.esFavorito = esFavorito;
              this.cdr.detectChanges();
            },
          });
        }

        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error al cargar trabajador:', error);
      },
    });
  }

  private cargarPortafolios(trabajadorId: number): void {
    this.portafolioService.obtenerPortafoliosConImagenes(trabajadorId).subscribe({
      next: (portafolios) => {
        this.portafolios = portafolios.sort(
          (a, b) => new Date(b.fechaCreacion).getTime() - new Date(a.fechaCreacion).getTime(),
        );

        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error al cargar portafolios:', error);
      },
    });
  }

  private cargarCalificaciones(trabajadorId: number): void {
    this.calificacionService.obtenerCalificacionesPorTrabajador(trabajadorId).subscribe({
      next: (calificaciones) => {
        this.calificaciones = calificaciones.sort(
          (a, b) =>
            new Date(b.fechaCalificacion).getTime() - new Date(a.fechaCalificacion).getTime(),
        );

        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error al cargar calificaciones:', error);
      },
    });
  }

  get totalImagenes(): number {
    return this.portafolios.reduce((acc, p) => acc + p.imagenes.length, 0);
  }

  get imagenesPreview() {
    return this.portafolios
      .flatMap((portafolio) =>
        portafolio.imagenes.map((imagen) => ({
          ...imagen,
          titulo: portafolio.titulo,
        })),
      )
      .slice(0, 6);
  }

  abrirModalSolicitud(): void {
    this.mostrarModalSolicitud = true;
    this.cdr.detectChanges();
  }

  cerrarModalSolicitud(): void {
    this.mostrarModalSolicitud = false;

    this.descripcionSolicitud = '';
    this.fechaDeseada = '';
    this.presupuesto = undefined;
    this.cdr.detectChanges();
  }

  enviarSolicitud(): void {
    if (!this.trabajador) {
      return;
    }

    if (!this.descripcionSolicitud.trim()) {
      this.errorMsg = 'La descripción es obligatoria';

      setTimeout(() => {
        this.errorMsg = '';
      }, 3000);
      return;
    }

    if (!this.fechaDeseada) {
      this.errorMsg = 'La fecha deseada es obligatoria';

      setTimeout(() => {
        this.errorMsg = '';
      }, 3000);

      return;
    }

    if (!this.presupuesto || this.presupuesto <= 0) {
      this.errorMsg = 'El presupuesto debe ser mayor a 0';

      setTimeout(() => {
        this.errorMsg = '';
      }, 3000);

      return;
    }

    this.enviandoSolicitud = true;

    const request = {
      trabajadorId: this.trabajador.id,
      descripcion: this.descripcionSolicitud,
      fechaDeseada: this.fechaDeseada,
      presupuesto: this.presupuesto,
    };

    this.solicitudService.crearSolicitud(request).subscribe({
      next: () => {
        this.enviandoSolicitud = false;

        this.cerrarModalSolicitud();

        this.successMsg = 'Solicitud enviada correctamente';

        setTimeout(() => {
          this.router.navigate(['/mis-solicitudes']);
        }, 1500);
      },
      error: (error) => {
        console.error(error);

        this.enviandoSolicitud = false;

        this.errorMsg = 'No se pudo enviar la solicitud';

        setTimeout(() => {
          this.errorMsg = '';
        }, 3000);
      },
    });
  }

  abrirModalCalificacion(): void {
    this.mostrarModalCalificacion = true;
  }

  cerrarModalCalificacion(): void {
    this.mostrarModalCalificacion = false;

    this.estrellasSeleccionadas = 0;
    this.comentarioCalificacion = '';

    this.modoEdicionCalificacion = false;
    this.calificacionEditandoId = undefined;
  }

  enviarCalificacion(): void {
    if (!this.trabajador) {
      return;
    }

    const usuario = this.authService.getUsuario();

    if (!usuario) {
      this.errorMsg = 'Debes iniciar sesión';

      setTimeout(() => {
        this.errorMsg = '';
      }, 3000);

      return;
    }

    if (this.estrellasSeleccionadas === 0) {
      this.errorMsg = 'Selecciona una calificación';

      setTimeout(() => {
        this.errorMsg = '';
      }, 3000);

      return;
    }

    this.enviandoCalificacion = true;

    const request = {
      trabajadorId: this.trabajador.id,
      clienteId: usuario.id,
      estrellas: this.estrellasSeleccionadas,
      comentario: this.comentarioCalificacion,
    };

    if (this.modoEdicionCalificacion) {
      this.actualizarCalificacion(request);
    } else {
      this.crearCalificacion(request);
    }
  }

  private crearCalificacion(request: any): void {
    this.calificacionService.crearCalificacion(request).subscribe({
      next: () => {
        this.finalizarGuardado('Reseña enviada correctamente');
      },
      error: () => {
        this.errorMsg = 'No se pudo enviar la reseña';
      },
    });
  }

  private actualizarCalificacion(request: any): void {
    if (!this.calificacionEditandoId) {
      return;
    }

    this.calificacionService
      .actualizarCalificacion(this.calificacionEditandoId, request)
      .subscribe({
        next: () => {
          this.finalizarGuardado('Reseña actualizada correctamente');
        },
        error: () => {
          this.errorMsg = 'No se pudo actualizar la reseña';
        },
      });
  }

  private finalizarGuardado(mensaje: string): void {
    this.enviandoCalificacion = false;

    this.cargarCalificaciones(this.trabajador!.id);

    this.cargarTrabajador(this.trabajador!.id);

    this.cerrarModalCalificacion();

    this.successMsg = mensaje;

    setTimeout(() => {
      this.successMsg = '';
    }, 3000);
  }

  irMiPortafolio(): void {
    this.router.navigate(['/mi-portafolio']);
  }

  editarCalificacion(calificacion: Calificacion): void {
    this.modoEdicionCalificacion = true;
    this.calificacionEditandoId = calificacion.id;

    this.estrellasSeleccionadas = calificacion.estrellas;

    this.comentarioCalificacion = calificacion.comentario ?? '';

    this.mostrarModalCalificacion = true;
  }

  eliminarCalificacion(id: number): void {
    const confirmar = confirm('¿Deseas eliminar esta reseña?');

    if (!confirmar) {
      return;
    }

    this.calificacionService.eliminarCalificacion(id).subscribe({
      next: () => {
        this.successMsg = 'Reseña eliminada correctamente';

        this.cargarCalificaciones(this.trabajador!.id);

        this.cargarTrabajador(this.trabajador!.id);

        setTimeout(() => {
          this.successMsg = '';
        }, 3000);
      },
      error: () => {
        this.errorMsg = 'No se pudo eliminar la reseña';
      },
    });
  }
  obtenerIconoEspecialidad(nombre: string): string {
    return this.iconosEspecialidades[nombre] ?? '🛠️';
  }

  toggleFavorito(): void {
    if (!this.trabajador) {
      return;
    }

    const usuario = this.authService.getUsuario();

    if (!usuario) {
      return;
    }

    if (this.esFavorito) {
      this.favoritoService.eliminarFavorito(usuario.id, this.trabajador.id).subscribe({
        next: () => {
          this.esFavorito = false;

          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error(error);
        },
      });

      return;
    }

    this.favoritoService.agregarFavorito(this.trabajador.id, usuario.id).subscribe({
      next: () => {
        this.esFavorito = true;

        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error(error);
      },
    });
  }
}
