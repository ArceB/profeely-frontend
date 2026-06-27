import { Component, OnInit, inject } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { CommonModule } from '@angular/common';
import { Header } from '../../components/header/header';

@Component({
  selector: 'app-main-layout',
  imports: [CommonModule, RouterOutlet, Header],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.css',
})
export class MainLayout implements OnInit {
  private authService = inject(AuthService);

  private router = inject(Router);

  usuario = this.authService.usuario;

  hasRole(rol: string): boolean {
    return this.authService.hasRole(rol);
  }

  ngOnInit(): void {
    this.authService.obtenerUsuarioActual().subscribe({
      error: (error) => console.error(error),
    });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  menuCuentaAbierto = false;
  toggleMenuCuenta(): void {
    this.menuCuentaAbierto = !this.menuCuentaAbierto;
  }
}
