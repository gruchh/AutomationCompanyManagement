import { Routes } from '@angular/router';
import { Dashboard } from './dashboard';
import { Employees } from './employees/employees';
import { Projects } from './projects/projects';
import { Messages } from './messages/messages';
import { Profile } from '../profile/profile';
import { canActivateAuthRole } from '../../core/guards/auth.guard';

export const DASHBOARD_ROUTES: Routes = [
  {
    path: '',
    component: Dashboard,
  },
  {
    path: 'employees',
    component: Employees,
    canActivate: [canActivateAuthRole],
    data: { role: 'ADMIN' },
  },
  {
    path: 'projects',
    component: Projects,
  },
  {
    path: 'messages',
    component: Messages,
  },
  {
    path: 'profile',
    component: Profile,
    canActivate: [canActivateAuthRole],
  },
  {
    path: 'administration',
    loadComponent: () =>
      import('./administration/administration').then((m) => m.Administration),
    canActivate: [canActivateAuthRole],
    data: { role: 'ADMIN' },
  },
];
