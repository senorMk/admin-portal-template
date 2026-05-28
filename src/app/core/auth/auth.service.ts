import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '@env/environment';
import { FlagsService } from '../flags/flags.service';

export interface AuthUser {
  sub: string;
  email: string;
  userType: 'CLIENT' | 'STAFF';
  role?: string;
}

export interface SignUpPayload {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  password: string;
}

const TOKEN_KEY = 'app.access_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly flags = inject(FlagsService);
  readonly user = signal<AuthUser | null>(this.decodeUser(this.accessToken));

  get accessToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  isAuthenticated(): boolean {
    return !!this.accessToken;
  }

  async login(email: string, password: string): Promise<void> {
    const res = await firstValueFrom(
      this.http.post<{ accessToken: string; refreshToken?: string }>(
        `${environment.apiUrl}/auth/login`,
        { email, password },
      ),
    );
    localStorage.setItem(TOKEN_KEY, res.accessToken);
    this.user.set(this.decodeUser(res.accessToken));
    await this.flags.bootstrap();
  }

  /** Decode user fields from a JWT's payload segment. Returns null on malformed tokens. */
  private decodeUser(token: string | null): AuthUser | null {
    if (!token) return null;
    const segment = token.split('.')[1];
    if (!segment) return null;
    try {
      const padded = segment.replace(/-/g, '+').replace(/_/g, '/');
      const json = atob(padded + '='.repeat((4 - (padded.length % 4)) % 4));
      const payload = JSON.parse(json) as Partial<AuthUser>;
      if (!payload.sub || !payload.email || !payload.userType) return null;
      return {
        sub: payload.sub,
        email: payload.email,
        userType: payload.userType,
        role: payload.role,
      };
    } catch {
      return null;
    }
  }

  signUp(payload: SignUpPayload): Promise<void> {
    return firstValueFrom(
      this.http.post<void>(`${environment.apiUrl}/auth/sign-up`, payload),
    );
  }

  requestPasswordReset(email: string): Promise<void> {
    return firstValueFrom(
      this.http.post<void>(`${environment.apiUrl}/auth/password-reset/request`, {
        email,
      }),
    );
  }

  confirmPasswordReset(token: string, newPassword: string): Promise<void> {
    return firstValueFrom(
      this.http.post<void>(`${environment.apiUrl}/auth/password-reset/confirm`, {
        token,
        newPassword,
      }),
    );
  }

  verifyEmail(token: string): Promise<void> {
    return firstValueFrom(
      this.http.post<void>(`${environment.apiUrl}/auth/verify-email`, { token }),
    );
  }

  resendVerification(email: string): Promise<void> {
    return firstValueFrom(
      this.http.post<void>(`${environment.apiUrl}/auth/verify-email/resend`, {
        email,
      }),
    );
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    this.user.set(null);
    this.flags.clear();
  }
}
