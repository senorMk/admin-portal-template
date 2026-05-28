import { Routes } from '@angular/router';
import { roleGuard } from '@core/auth/role.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./client/dashboard/dashboard.component').then(
        (m) => m.DashboardComponent,
      ),
  },
  {
    path: 'staff/dashboard',
    loadComponent: () =>
      import('./client/dashboard/dashboard.component').then(
        (m) => m.DashboardComponent,
      ),
  },
  {
    path: 'admin/users',
    canActivate: [roleGuard(['ADMIN'])],
    loadComponent: () =>
      import('./admin/users/users-admin.component').then(
        (m) => m.UsersAdminComponent,
      ),
  },
  {
    path: 'admin/flags',
    canActivate: [roleGuard(['ADMIN'])],
    loadComponent: () =>
      import('./admin/flags/flags-admin.component').then(
        (m) => m.FlagsAdminComponent,
      ),
  },
];
