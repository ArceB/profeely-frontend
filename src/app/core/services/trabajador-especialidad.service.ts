import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

import { TrabajadorEspecialidadRequest } from '../models/trabajador-especialidad-request.model';

@Injectable({
  providedIn: 'root',
})
export class TrabajadorEspecialidadService {
  private apiUrl = environment.apiUrl + '/api/trabajador-especialidad';

  constructor(private http: HttpClient) {}

  crearRelacion(request: TrabajadorEspecialidadRequest) {
    return this.http.post(this.apiUrl, request);
  }

  actualizarEspecialidades(trabajadorId: number, especialidadesIds: number[]): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/trabajador/${trabajadorId}`, {
      especialidadesIds,
    });
  }
}
