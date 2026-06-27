import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class UsuarioService {
  private apiUrl = environment.apiUrl + '/api/usuarios';

  constructor(private http: HttpClient) {}

  subirFotoPerfil(archivo: File): Observable<string> {
    const formData = new FormData();

    formData.append('archivo', archivo);

    return this.http.post(`${this.apiUrl}/foto-perfil`, formData, {
      responseType: 'text',
    });
  }

  actualizarMiPerfil(request: any): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/mi-perfil`, request);
  }
}