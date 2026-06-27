import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

import { Calificacion } from '../models/calificacion.model';
import { CalificacionRequest } from '../models/calificacion-request.model';

@Injectable({
  providedIn: 'root',
})
export class CalificacionService {
  private apiUrl = environment.apiUrl + '/api/calificaciones';

  constructor(private http: HttpClient) {}

  crearCalificacion(request: CalificacionRequest): Observable<string> {
    return this.http.post(this.apiUrl, request, {
      responseType: 'text',
    });
  }

  obtenerCalificacionesPorTrabajador(trabajadorId: number): Observable<Calificacion[]> {
    return this.http.get<Calificacion[]>(`${this.apiUrl}/trabajador/${trabajadorId}`);
  }

  obtenerCalificacionesPorCliente(clienteId: number): Observable<Calificacion[]> {
    return this.http.get<Calificacion[]>(`${this.apiUrl}/cliente/${clienteId}`);
  }

  actualizarCalificacion(id: number, request: CalificacionRequest): Observable<string> {
    return this.http.put(`${this.apiUrl}/${id}`, request, {
      responseType: 'text',
    });
  }

  eliminarCalificacion(id: number): Observable<string> {
    return this.http.delete(`${this.apiUrl}/${id}`, {
      responseType: 'text',
    });
  }
}
