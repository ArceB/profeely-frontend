import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router, RouterOutlet } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { Usuario } from '../models/usuario.model';

import { environment } from '../../../environments/environment';

import { LoginRequest } from '../models/login-request.model';
import { LoginResponse } from '../models/login-response.model';
import { RegisterRequest } from '../models/register-request.model';
import { RegisterResponse } from '../models/register-response.model';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private apiUrl = environment.apiUrl;

  private usuarioActual = signal<Usuario | undefined>(undefined);

  usuario = this.usuarioActual.asReadonly();

  constructor(private http: HttpClient) {
    const usuario = localStorage.getItem('usuario');

    if (usuario) {
      this.usuarioActual.set(JSON.parse(usuario));
    }
  }

  login(request: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/auth/login`, request);
  }

  obtenerUsuarioActual(): Observable<Usuario> {
    return this.http.get<Usuario>(`${this.apiUrl}/auth/me`).pipe(
      tap((usuario) => {
        this.usuarioActual.set(usuario);

        localStorage.setItem('usuario', JSON.stringify(usuario));
      }),
    );
  }

  setUsuario(usuario: Usuario): void {
    this.usuarioActual.set(usuario);
    localStorage.setItem('usuario', JSON.stringify(usuario));
  }

  getUsuario(): Usuario | undefined {
    return this.usuarioActual();
  }

  hasRole(rol: string): boolean {
    const usuario = this.usuarioActual();

    return usuario?.rol === rol;
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    this.usuarioActual.set(undefined);
  }

  register(request: RegisterRequest): Observable<RegisterResponse> {
    return this.http.post<RegisterResponse>(`${this.apiUrl}/auth/register`, request);
  }

  subirFotoPerfil(archivo: File): Observable<string> {
    const formData = new FormData();

    formData.append('archivo', archivo);

    return this.http.post(`${this.apiUrl}/api/usuarios/foto-perfil`, formData, {
      responseType: 'text',
    });
  }
}
