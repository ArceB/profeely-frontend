import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {environment} from '../../../environments/environment';

import { Alcaldia } from '../models/alcaldia.model';

@Injectable({
  providedIn: 'root',
})
export class AlcaldiaService {
  private apiUrl = environment.apiUrl + '/api/alcaldias';

  constructor(private http: HttpClient) {}

  obtenerAlcaldias(): Observable<Alcaldia[]> {
    return this.http.get<Alcaldia[]>(this.apiUrl);
  }
}
