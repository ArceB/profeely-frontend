export interface CambiarEstadoSolicitudRequest {
  estado: 'PENDIENTE' | 'ACEPTADA' | 'RECHAZADA' | 'FINALIZADA';
}
