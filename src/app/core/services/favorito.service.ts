import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Favorito } from '../models/favorito.model';

import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class FavoritoService {
  private apiUrl = environment.apiUrl + '/api/favoritos';

  constructor(private http: HttpClient) {}

  obtenerMisFavoritos() {
    return this.http.get<Favorito[]>(`${this.apiUrl}/mis-favoritos`);
  }

  agregarFavorito(trabajadorId: number, usuarioId: number) {
    return this.http.post(
      this.apiUrl,
      {
        trabajadorId,
        usuarioId,
      },
      {
        responseType: 'text',
      },
    );
  }

  eliminarFavorito(usuarioId: number, trabajadorId: number) {
    return this.http.delete(`${this.apiUrl}/usuario/${usuarioId}/trabajador/${trabajadorId}`, {
      responseType: 'text',
    });
  }

  esFavorito(trabajadorId: number) {
    return this.http.get<boolean>(`${this.apiUrl}/existe/${trabajadorId}`);
  }
}
