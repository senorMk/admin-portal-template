import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const roleGuard = (allowed: string[]): CanActivateFn => {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);
    const role = auth.user()?.role;
    if (role && allowed.includes(role)) return true;
    // No role at all → token is missing a staff profile; sign the user out
    // rather than redirecting inside /app, which can cycle through guards.
    if (!role) {
      auth.logout();
      return router.createUrlTree(['/sign-in'], {
        queryParams: { reason: 'missing-role' },
      });
    }
    // Has a role but not one this route accepts → bounce home (no loop risk
    // because the home guard now requires a role).
    return router.createUrlTree(['/app']);
  };
};
