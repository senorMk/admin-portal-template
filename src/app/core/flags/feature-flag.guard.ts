import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { FlagsService } from './flags.service';

/**
 * Route guard that allows navigation only when the named feature flag
 * resolves to true. Off → redirect to the app shell (caller may swap in
 * a 404 route if they prefer).
 */
export const featureFlagGuard = (key: string): CanActivateFn => {
  return async () => {
    const flags = inject(FlagsService);
    const router = inject(Router);
    if (!flags.isReady()) {
      await flags.bootstrap();
    }
    if (flags.isEnabledNow(key)) return true;
    return router.createUrlTree(['/app']);
  };
};
