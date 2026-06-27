import { inject } from '@angular/core';
import { CanActivateChildFn, Router } from '@angular/router';

import { AuthService } from '../services/auth.service';

export const perfilCompletoGuard: CanActivateChildFn = (childRoute, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const usuario = authService.getUsuario();

  if (!usuario) {
    return router.createUrlTree(['/login']);
  }

  if (usuario.perfilCompleto) {
    return true;
  }

  const url = state.url;

  switch (usuario.rol) {
    case 'EMPRESA':
      if (url === '/completar-perfil/empresa') {
        return true;
      }

      return router.createUrlTree(['/completar-perfil/empresa']);

    case 'TRABAJADOR':
      if (
        url === '/completar-perfil/trabajador' ||
        url === '/completar-perfil/trabajador/especialidades'
      ) {
        return true;
      }

      return router.createUrlTree(['/completar-perfil/trabajador']);

    default:
      return true;
  }
};
