import { CommonModule } from '@angular/common';
import { Component, computed } from '@angular/core';
import { inject } from '@angular/core';

import { LandingPublic } from '../landing-public/landing-public';
import { DashboardTrabajador } from '../dashboard-trabajador/dashboard-trabajador';
import { AuthService } from '../../../core/services/auth.service';
import { Header } from '../../../shared/components/header/header';


@Component({
  selector: 'app-landing',
  imports: [CommonModule, LandingPublic, DashboardTrabajador, Header],
  templateUrl: './landing.html',
  styleUrl: './landing.css',
})
export class Landing {
  private authService = inject(AuthService);

  esTrabajador = computed(() => {
    return this.authService.usuario()?.rol === 'TRABAJADOR';
  });
}
