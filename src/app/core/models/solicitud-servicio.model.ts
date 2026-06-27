export interface SolicitudServicio {
  id: number;
  clienteId: number;
  clienteNombre: string;
  trabajadorId: number;
  trabajadorNombre: string;
  descripcion: string;
  estado: 'PENDIENTE' | 'ACEPTADA' | 'RECHAZADA' | 'FINALIZADA';
  fechaSolicitud: string;
  fechaActualizacion?: string;
  fechaDeseada?: string;
  presupuesto?: number;
  clienteTelefono?: string | null;
  trabajadorTelefono?: string | null;
}