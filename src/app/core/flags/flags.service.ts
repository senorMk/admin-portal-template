import { Injectable, Signal, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '@env/environment';

export interface EvaluatedFlag {
  key: string;
  description: string;
  enabled: boolean;
}

@Injectable({ providedIn: 'root' })
export class FlagsService {
  private readonly http = inject(HttpClient);

  private readonly state = signal<ReadonlyMap<string, EvaluatedFlag>>(
    new Map(),
  );
  private readonly loaded = signal(false);

  /** True once we've successfully bootstrapped at least once. */
  readonly isReady: Signal<boolean> = this.loaded.asReadonly();

  /**
   * Reactive flag lookup. Returns `false` until `bootstrap()` has resolved.
   * Use this in templates and effects.
   */
  isEnabled(key: string): Signal<boolean> {
    return computed(() => this.state().get(key)?.enabled === true);
  }

  /** Synchronous read, for guards and one-off checks. */
  isEnabledNow(key: string): boolean {
    return this.state().get(key)?.enabled === true;
  }

  /**
   * Fetch the evaluated flag map for the current user. Safe to call on
   * login, logout, and app bootstrap. Failures are logged and the in-memory
   * map is cleared so callers fall back to disabled-by-default.
   */
  async bootstrap(): Promise<void> {
    try {
      const flags = await firstValueFrom(
        this.http.get<EvaluatedFlag[]>(`${environment.apiUrl}/flags`),
      );
      const map = new Map<string, EvaluatedFlag>();
      for (const f of flags) map.set(f.key, f);
      this.state.set(map);
      this.loaded.set(true);
    } catch {
      this.state.set(new Map());
      this.loaded.set(false);
    }
  }

  clear(): void {
    this.state.set(new Map());
    this.loaded.set(false);
  }
}
