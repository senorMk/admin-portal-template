import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth.service';

const AUTH_ENDPOINTS = ['/auth/login', '/auth/sign-up', '/auth/password-reset'];

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const token = auth.accessToken;
  if (token) {
    req = req.clone({
      setHeaders: { Authorization: `Bearer ${token}` },
    });
  }
  return next(req).pipe(
    catchError((err: unknown) => {
      if (
        err instanceof HttpErrorResponse &&
        err.status === 401 &&
        !AUTH_ENDPOINTS.some((p) => req.url.includes(p))
      ) {
        auth.logout();
        void router.navigate(['/sign-in'], {
          queryParams: { returnUrl: router.url, reason: 'session-expired' },
        });
      }
      return throwError(() => err);
    }),
  );
};
