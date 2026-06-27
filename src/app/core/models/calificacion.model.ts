export interface Calificacion {
  id: number;

  trabajadorId: number;
  trabajadorNombre: string;

  clienteId: number;
  clienteNombre: string;

  estrellas: number;
  comentario: string;

  fechaCalificacion: string;
}