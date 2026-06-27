import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';

import { AuthService } from '../services/auth.service';

export const roleGuard =
  (...roles: string[]): CanActivateFn =>
  () => {
    const authService = inject(AuthService);
    const router = inject(Router);

    const tienePermiso = roles.some((rol) => authService.hasRole(rol));

    if (tienePermiso) {
      return true;
    }

    router.navigate(['/']);
    return false;
  };
