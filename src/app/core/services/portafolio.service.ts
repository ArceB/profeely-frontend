import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { forkJoin, Observable, switchMap } from 'rxjs';
import { map } from 'rxjs/operators';

import { environment } from '../../../environments/environment';

import { ImagenPortafolio, Portafolio, PortafolioConImagenes } from '../models/portafolio.model';

@Injectable({
  providedIn: 'root',
})
export class PortafolioService {
  private portafoliosUrl = environment.apiUrl + '/api/portafolios';
  private imagenesUrl = environment.apiUrl + '/api/imagenes-portafolio';

  constructor(private http: HttpClient) {}

  obtenerPortafoliosPorTrabajador(trabajadorId: number): Observable<Portafolio[]> {
    return this.http.get<Portafolio[]>(`${this.portafoliosUrl}/trabajador/${trabajadorId}`);
  }

  obtenerImagenesPorPortafolio(portafolioId: number): Observable<ImagenPortafolio[]> {
    return this.http.get<ImagenPortafolio[]>(`${this.imagenesUrl}/portafolio/${portafolioId}`);
  }

  obtenerPortafoliosConImagenes(trabajadorId: number): Observable<PortafolioConImagenes[]> {
    return this.obtenerPortafoliosPorTrabajador(trabajadorId).pipe(
      switchMap((portafolios) => {
        if (portafolios.length === 0) {
          return [[]];
        }

        return forkJoin(
          portafolios.map((portafolio) =>
            this.obtenerImagenesPorPortafolio(portafolio.id).pipe(
              map((imagenes) => ({ ...portafolio, imagenes })),
            ),
          ),
        );
      }),
    );
  }

  crear(data: any): Observable<Portafolio> {
    return this.http.post<Portafolio>(this.portafoliosUrl, data);
  }

  subirImagen(archivo: File, portafolioId: number): Observable<any> {
    const formData = new FormData();

    formData.append('archivo', archivo);
    formData.append('portafolioId', portafolioId.toString());

    return this.http.post(`${this.imagenesUrl}/upload`, formData, {
      responseType: 'text',
    });
  }

  eliminar(id: number): Observable<any> {
    return this.http.delete(`${this.portafoliosUrl}/${id}`, {
      responseType: 'text',
    });
  }

  eliminarImagen(id: number): Observable<any> {
    return this.http.delete(`${this.imagenesUrl}/${id}`, {
      responseType: 'text',
    });
  }

  actualizar(id: number, data: any): Observable<any> {
    return this.http.put(`${this.portafoliosUrl}/${id}`, data, {
      responseType: 'text',
    });
  }
}
