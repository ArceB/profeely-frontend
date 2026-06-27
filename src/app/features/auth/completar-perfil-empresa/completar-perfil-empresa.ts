import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';
import { EmpresaService } from '../../../core/services/empresa.service';
import { EmpresaRequest } from '../../../core/models/empresa-request.model';

@Component({
  selector: 'app-completar-perfil-empresa',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './completar-perfil-empresa.html',
  styleUrl: './completar-perfil-empresa.css',
})
export class CompletarPerfilEmpresa implements OnInit {
  nombreComercial = '';
  rfc = '';
  descripcion = '';
  sitioWeb = '';

  cargando = false;
  errorMsg = '';

  private usuarioId = 0;

  constructor(
    private authService: AuthService,
    private empresaService: EmpresaService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    console.log(this.authService.getUsuario());

    const usuario = this.authService.getUsuario();

    if (!usuario) {
      this.router.navigate(['/login']);
      return;
    }

    this.usuarioId = usuario.id;
  }

  guardar(): void {
    console.log('Entró a guardar');

    if (!this.nombreComercial || !this.rfc) {
      this.errorMsg = 'Nombre comercial y RFC son obligatorios.';
      return;
    }

    this.cargando = true;

    console.log('Usuario ID:', this.usuarioId);

    const request: EmpresaRequest = {
      usuarioId: this.usuarioId,
      nombreComercial: this.nombreComercial,
      rfc: this.rfc,
      descripcion: this.descripcion,
      sitioWeb: this.sitioWeb,
    };

    console.log('Request:', request);

    this.empresaService.crearEmpresa(request).subscribe({
      next: () => {
        this.authService.obtenerUsuarioActual().subscribe(() => {
          this.router.navigate(['/']);
        });
      },
      error: (error) => {
        console.error('Error:', error);
        this.cargando = false;

        if (error.error?.message) {
          this.errorMsg = error.error.message;
          return;
        }

        if (typeof error.error === 'object') {
          this.errorMsg = Object.values(error.error).join('\n');
          return;
        }

        this.errorMsg = 'No se pudo completar el perfil.';
      },
    });
  }
}
