import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { forkJoin } from 'rxjs';
import { Observable } from 'rxjs';

import { AuthService } from '../../../core/services/auth.service';
import { TrabajadorService } from '../../../core/services/trabajador.service';
import { PortafolioService } from '../../../core/services/portafolio.service';
import { ImagenPortafolio } from '../../../core/models/portafolio.model';
import { PortafolioConImagenes } from '../../../core/models/portafolio.model';

import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-mi-portafolio',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './mi-portafolio.html',
  styleUrl: './mi-portafolio.css',
})
export class MiPortafolio implements OnInit {
  private authService = inject(AuthService);
  private trabajadorService = inject(TrabajadorService);
  private portafolioService = inject(PortafolioService);

  portafolios: PortafolioConImagenes[] = [];

  titulo = '';
  descripcion = '';
  guardando = false;

  trabajadorId?: number;

  mostrarModalNuevoProyecto = false;

  imagenesExistentes: ImagenPortafolio[] = [];

  imagenesSeleccionadas: File[] = [];

  previewImagenesNuevas: string[] = [];

  toastMsg = '';
  toastTipo: 'success' | 'error' = 'success';

  modoEdicion = false;
  proyectoEditandoId?: number;

  constructor(private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.cargarPortafolios();
  }

  cargarPortafolios(): void {
    const usuario = this.authService.usuario();

    if (!usuario) {
      return;
    }

    this.trabajadorService.obtenerPorUsuario(usuario.id).subscribe({
      next: (trabajador) => {
        this.trabajadorId = trabajador.id;
        this.cdr.detectChanges();

        this.portafolioService.obtenerPortafoliosConImagenes(trabajador.id).subscribe({
          next: (portafolios) => {
            this.portafolios = portafolios.sort(
              (a, b) => new Date(b.fechaCreacion).getTime() - new Date(a.fechaCreacion).getTime(),
            );

            this.cdr.detectChanges();
          },
        });
      },

      error: (error) => {
        console.error(error);
        console.log(error.error.message);
      },
    });
  }

  crearProyecto(): void {
    if (!this.trabajadorId) {
      return;
    }

    if (!this.titulo.trim()) {
      alert('Ingresa un título.');
      return;
    }

    this.guardando = true;

    const dto = {
      trabajadorId: this.trabajadorId,
      titulo: this.titulo,
      descripcion: this.descripcion,
    };

    this.portafolioService.crear(dto).subscribe({
      next: (portafolioCreado) => {
        if (this.imagenesSeleccionadas.length === 0) {
          this.finalizarCreacion();
          return;
        }

        console.log('IMAGENES');
        console.log(this.imagenesSeleccionadas);

        this.imagenesSeleccionadas.forEach((img, i) => {
          console.log(i, img?.name);
        });

        const uploads = this.imagenesSeleccionadas
          .filter((imagen) => imagen)
          .map((imagen) => this.portafolioService.subirImagen(imagen, portafolioCreado.id));

        forkJoin(uploads).subscribe({
          next: () => {
            this.finalizarCreacion();
          },
          error: (error) => {
            console.error(error);
            this.guardando = false;

            this.mostrarToast('No se pudo crear el proyecto.', 'error');
          },
        });
      },
    });
  }

  abrirModalNuevoProyecto(): void {
    this.mostrarModalNuevoProyecto = true;
  }

  cerrarModalNuevoProyecto(): void {
    this.mostrarModalNuevoProyecto = false;

    this.titulo = '';
    this.descripcion = '';

    this.imagenesSeleccionadas = [];
    this.previewImagenesNuevas = [];
    this.imagenesExistentes = [];

    this.modoEdicion = false;
    this.proyectoEditandoId = undefined;
  }

  seleccionarImagenes(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (!input.files) {
      return;
    }

    const nuevasImagenes = Array.from(input.files);

    const totalImagenes =
      this.imagenesExistentes.length + this.imagenesSeleccionadas.length + nuevasImagenes.length;

    if (totalImagenes > 10) {
      this.mostrarToast('Máximo 10 imágenes por proyecto.', 'error');
      return;
    }

    for (const imagen of nuevasImagenes) {
      const pesoMB = imagen.size / 1024 / 1024;

      if (pesoMB > 4) {
        this.mostrarToast(`${imagen.name} supera los 4 MB.`, 'error');

        return;
      }
    }

    this.imagenesSeleccionadas.push(...nuevasImagenes);

    const previews = nuevasImagenes.map((archivo) => URL.createObjectURL(archivo));

    this.previewImagenesNuevas.push(...previews);

    input.value = '';
  }

  private finalizarCreacion(): void {
    this.titulo = '';
    this.descripcion = '';
    this.imagenesSeleccionadas = [];
    this.previewImagenesNuevas = [];
    this.imagenesExistentes = [];

    this.guardando = false;

    this.cerrarModalNuevoProyecto();

    this.cargarPortafolios();

    this.mostrarToast('Proyecto creado correctamente.', 'success');
  }

  private mostrarToast(mensaje: string, tipo: 'success' | 'error' = 'success'): void {
    this.toastMsg = mensaje;
    this.toastTipo = tipo;

    setTimeout(() => {
      this.toastMsg = '';
    }, 3000);
  }

  eliminarImagenNueva(index: number): void {
    URL.revokeObjectURL(this.previewImagenesNuevas[index]);

    this.previewImagenesNuevas.splice(index, 1);
    this.imagenesSeleccionadas.splice(index, 1);
  }

  eliminarProyecto(id: number): void {
    const confirmar = confirm('¿Deseas eliminar este proyecto?');

    if (!confirmar) {
      return;
    }

    this.portafolioService.eliminar(id).subscribe({
      next: () => {
        this.cargarPortafolios();

        this.mostrarToast('Proyecto eliminado correctamente.', 'success');
      },
      error: () => {
        this.mostrarToast('No se pudo eliminar el proyecto.', 'error');
      },
    });
  }

  abrirEditarProyecto(proyecto: PortafolioConImagenes): void {
    this.modoEdicion = true;
    this.proyectoEditandoId = proyecto.id;

    this.titulo = proyecto.titulo;
    this.descripcion = proyecto.descripcion;

    this.imagenesExistentes = [...proyecto.imagenes];

    this.imagenesSeleccionadas = [];
    this.previewImagenesNuevas = [];

    this.mostrarModalNuevoProyecto = true;
  }

  eliminarImagenExistente(imagenId: number): void {
    this.portafolioService.eliminarImagen(imagenId).subscribe({
      next: () => {
        this.imagenesExistentes = this.imagenesExistentes.filter((img) => img.id !== imagenId);

        this.mostrarToast('Imagen eliminada correctamente.', 'success');
      },

      error: () => {
        this.mostrarToast('No se pudo eliminar la imagen.', 'error');
      },
    });
  }

  actualizarProyecto(): void {
    if (!this.proyectoEditandoId || !this.trabajadorId) {
      return;
    }

    if (!this.titulo.trim()) {
      this.mostrarToast('Ingresa un título.', 'error');
      return;
    }

    this.guardando = true;

    const dto = {
      trabajadorId: this.trabajadorId,
      titulo: this.titulo,
      descripcion: this.descripcion,
    };

    this.portafolioService.actualizar(this.proyectoEditandoId, dto).subscribe({
      next: () => {
        if (this.imagenesSeleccionadas.length === 0) {
          this.finalizarEdicion();
          return;
        }

        const uploads = this.imagenesSeleccionadas.map((imagen) =>
          this.portafolioService.subirImagen(imagen, this.proyectoEditandoId!),
        );

        forkJoin(uploads).subscribe({
          next: () => {
            this.finalizarEdicion();
          },

          error: () => {
            this.guardando = false;

            this.mostrarToast('No se pudieron subir las imágenes.', 'error');
          },
        });
      },

      error: () => {
        this.guardando = false;

        this.mostrarToast('No se pudo actualizar el proyecto.', 'error');
      },
    });
  }

  private finalizarEdicion(): void {
    this.guardando = false;

    this.cerrarModalNuevoProyecto();

    this.cargarPortafolios();

    this.mostrarToast('Proyecto actualizado correctamente.', 'success');
  }
}
