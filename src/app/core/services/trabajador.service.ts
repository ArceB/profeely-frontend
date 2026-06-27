import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

import { Trabajador } from '../models/trabajador.model';
import { Especialidad } from '../models/especialidad.model';
import { TrabajadorRequest } from '../models/trabajador-request.model';

@Injectable({
  providedIn: 'root',
})
export class TrabajadorService {
  private apiUrl = environment.apiUrl + '/api/trabajadores';

  constructor(private http: HttpClient) {}

  obtenerTrabajadores(): Observable<Trabajador[]> {
    return this.http.get<Trabajador[]>(this.apiUrl);
  }

  obtenerTrabajador(id: number): Observable<Trabajador> {
    return this.http.get<Trabajador>(`${this.apiUrl}/${id}`);
  }

  obtenerEspecialidadesPorTrabajador(trabajadorId: number): Observable<Especialidad[]> {
    return this.http.get<Especialidad[]>(
      environment.apiUrl + `/api/trabajador-especialidad/trabajador/${trabajadorId}`,
    );
  }

  buscarTrabajadores(especialidadId?: number, alcaldiaId?: number): Observable<Trabajador[]> {
    let url = environment.apiUrl + '/api/trabajadores/buscar?';

    if (especialidadId) {
      url += `especialidad=${especialidadId}&`;
    }

    if (alcaldiaId) {
      url += `alcaldia=${alcaldiaId}`;
    }

    return this.http.get<Trabajador[]>(url);
  }

  crearTrabajador(request: TrabajadorRequest) {
    return this.http.post(this.apiUrl, request);
  }

  obtenerPorUsuario(usuarioId: number): Observable<Trabajador> {
    return this.http.get<Trabajador>(`${this.apiUrl}/usuario/${usuarioId}`);
  }

  actualizarTrabajador(id: number, request: TrabajadorRequest): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}`, request);
  }
}
