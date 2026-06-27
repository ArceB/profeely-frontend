import { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';
import { roleGuard } from './core/guards/role.guard';
import { perfilCompletoGuard } from './core/guards/perfil-completo.guard';
import { workerRedirectGuard } from './core/guards/worker-redirect.guard';

import { Admin } from './features/admin/admin';
import { Login } from './features/auth/login/login';
import { MainLayout } from './shared/layouts/main-layout/main-layout';
import { TrabajadoresList } from './features/trabajadores/trabajadores-list/trabajadores-list';
import { TrabajadorDetalle } from './features/trabajadores/trabajador-detalle/trabajador-detalle';
import { Landing } from './features/home/landing/landing';
import { Registro } from './features/auth/registro/registro';
import { CompletarPerfilEmpresa } from './features/auth/completar-perfil-empresa/completar-perfil-empresa';
import { CompletarPerfilTrabajador } from './features/auth/completar-perfil-trabajador/completar-perfil-trabajador';
import { CompletarPerfilTrabajadorEspecialidades } from './features/auth/completar-perfil-trabajador-especialidades/completar-perfil-trabajador-especialidades';
import {MiPortafolio} from './features/trabajadores/mi-portafolio/mi-portafolio';
import {CompletarPerfil} from './features/trabajadores/completar-perfil/completar-perfil';
import { MisSolicitudes } from './features/solicitudes/mis-solicitudes/mis-solicitudes';
import { MisSolicitudesTrabajador } from './features/solicitudes/mis-solicitudes-trabajador/mis-solicitudes-trabajador';
import { EspecialistasGuardados } from './features/favoritos/especialistas-guardados/especialistas-guardados';


export const routes: Routes = [
  {
    path: '',
    component: Landing,
  },
  {
    path: 'login',
    component: Login,
    canActivate: [guestGuard],
  },
  {
    path: 'registro',
    component: Registro,
    canActivate: [guestGuard],
  },
  {
    path: '',
    component: MainLayout,
    canActivate: [authGuard],
    canActivateChild: [perfilCompletoGuard],
    children: [
      {
        path: 'admin',
        component: Admin,
        canActivate: [roleGuard('ADMIN')],
      },
      {
        path: 'trabajadores',
        component: TrabajadoresList,
      },
      {
        path: 'trabajadores/:id',
        component: TrabajadorDetalle,
      },
      {
        path: 'completar-perfil/empresa',
        component: CompletarPerfilEmpresa,
      },
      {
        path: 'completar-perfil/trabajador',
        component: CompletarPerfilTrabajador,
      },
      {
        path: 'completar-perfil/trabajador/especialidades',
        component: CompletarPerfilTrabajadorEspecialidades,
      },
      {
        path: 'completar-perfil',
        component: CompletarPerfil,
      },
      {
        path: 'mi-portafolio',
        component: MiPortafolio,
      },
      {
        path: 'mis-solicitudes',
        component: MisSolicitudes,
        canActivate: [roleGuard('CLIENTE', 'EMPRESA')],
      },
      {
        path: 'mis-solicitudes-trabajador',
        component: MisSolicitudesTrabajador,
        canActivate: [roleGuard('TRABAJADOR')],
      },
      {
        path: 'especialistas-guardados',
        component: EspecialistasGuardados,
      },
      /**{
        path: 'solicitudes-recibidas',
        component: SolicitudesRecibidas,
        canActivate: [roleGuard('TRABAJADOR')],
      },**/
    ],
  },
  {
    path: '**',
    redirectTo: 'login',
  },
];
