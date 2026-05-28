import { Injectable, signal } from '@angular/core';

export type ToastTone = 'success' | 'error' | 'info';

export interface Toast {
  id: number;
  tone: ToastTone;
  message: string;
}

const DEFAULT_TTL_MS = 4_000;

@Injectable({ providedIn: 'root' })
export class ToastService {
  private nextId = 1;
  readonly toasts = signal<Toast[]>([]);

  success(message: string, ttl = DEFAULT_TTL_MS): void {
    this.push({ tone: 'success', message }, ttl);
  }

  error(message: string, ttl = 6_000): void {
    this.push({ tone: 'error', message }, ttl);
  }

  info(message: string, ttl = DEFAULT_TTL_MS): void {
    this.push({ tone: 'info', message }, ttl);
  }

  dismiss(id: number): void {
    this.toasts.update((list) => list.filter((t) => t.id !== id));
  }

  private push(t: Omit<Toast, 'id'>, ttl: number): void {
    const id = this.nextId++;
    this.toasts.update((list) => [...list, { id, ...t }]);
    if (ttl > 0) {
      setTimeout(() => this.dismiss(id), ttl);
    }
  }
}
