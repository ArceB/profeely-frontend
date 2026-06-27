export interface Portafolio {
  id: number;
  trabajadorId: number;
  titulo: string;
  descripcion: string;
  fechaCreacion: string;
}

export interface ImagenPortafolio {
  id: number;
  portafolioId: number;
  nombreArchivo: string;
  urlArchivo: string;
  tipoMime: string;
  fechaCarga: string;
}

export interface PortafolioConImagenes extends Portafolio {
  imagenes: ImagenPortafolio[];
}
