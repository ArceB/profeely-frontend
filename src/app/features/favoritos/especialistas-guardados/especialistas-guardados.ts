import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

import { Favorito } from '../../../core/models/favorito.model';
import { FavoritoService } from '../../../core/services/favorito.service';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-especialistas-guardados',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './especialistas-guardados.html',
  styleUrl: './especialistas-guardados.css',
})
export class EspecialistasGuardados implements OnInit {
  favoritos: Favorito[] = [];

  cargando = true;

  constructor(
    private favoritoService: FavoritoService,
    private router: Router,
    private authService: AuthService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.cargarFavoritos();
  }

  cargarFavoritos(): void {
    this.favoritoService.obtenerMisFavoritos().subscribe({
      next: (data) => {
        this.favoritos = data;
        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error(error);
        this.cargando = false;
      },
    });
  }

  verPerfil(trabajadorId: number): void {
    this.router.navigate(['/trabajadores', trabajadorId]);
  }

  eliminarFavorito(trabajadorId: number): void {
    const usuario = this.authService.getUsuario();

    if (!usuario) {
      return;
    }

    this.favoritoService.eliminarFavorito(usuario.id, trabajadorId).subscribe({
      next: () => {
        this.favoritos = this.favoritos.filter((f) => f.trabajadorId !== trabajadorId);
        this.cdr.detectChanges();
      },
    });
  }
}
