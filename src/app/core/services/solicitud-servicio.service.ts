import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

import { CrearSolicitudRequest } from '../models/crear-solicitud-request.model';
import { SolicitudServicio } from '../models/solicitud-servicio.model';

@Injectable({
  providedIn: 'root',
})
export class SolicitudServicioService {
  private apiUrl = environment.apiUrl + '/api/solicitudes';

  constructor(private http: HttpClient) {}

  crearSolicitud(request: CrearSolicitudRequest) {
    return this.http.post<void>(this.apiUrl, request);
  }

  obtenerMisSolicitudes() {
    return this.http.get<SolicitudServicio[]>(`${this.apiUrl}/mis-solicitudes`);
  }

  obtenerMisSolicitudesTrabajador() {
    return this.http.get<SolicitudServicio[]>(`${this.apiUrl}/mis-solicitudes-trabajador`);
  }

  cambiarEstado(solicitudId: number, estado: string) {
    return this.http.patch(`${this.apiUrl}/${solicitudId}/estado`, { estado });
  }
}
