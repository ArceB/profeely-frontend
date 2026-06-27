import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly title = signal('profeely-web');

  constructor(private authService: AuthService) {
    const token = localStorage.getItem('token');

    if (token) {
      this.authService.obtenerUsuarioActual().subscribe({
        error: () => {
          localStorage.removeItem('token');
        },
      });
    }
  }
}
