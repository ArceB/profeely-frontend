import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { environment } from '../../../environments/environment';

import { EmpresaRequest } from '../models/empresa-request.model';

@Injectable({
  providedIn: 'root',
})
export class EmpresaService {
  private apiUrl = environment.apiUrl + '/api/empresas';

  constructor(private http: HttpClient) {}

  crearEmpresa(request: EmpresaRequest) {
    return this.http.post(this.apiUrl, request);
  }
}
