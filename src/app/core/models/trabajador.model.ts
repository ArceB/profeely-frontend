import { EspecialidadSimple } from './especialidad-simple.model';

export interface Trabajador {
  id: number;

  usuarioId: number;

  nombre: string;

  apellido: string;

  email: string;

  fotoPerfil: string;

  descripcion: string;

  aniosExperiencia: number;

  alcaldiaId: number;

  alcaldia: string;

  verificado: boolean;

  calificacionPromedio: number;

  totalCalificaciones: number;

  especialidades: EspecialidadSimple[];
}
