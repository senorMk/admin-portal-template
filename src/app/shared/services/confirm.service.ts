import { Injectable, signal } from '@angular/core';

export type ConfirmTone = 'default' | 'danger';

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** 'danger' renders a red confirm button — use for destructive actions. */
  tone?: ConfirmTone;
}

interface ConfirmRequest extends ConfirmOptions {
  resolve: (confirmed: boolean) => void;
}

/**
 * Standardised confirmation dialog. Mirrors ToastService: this holds the
 * reactive state, ConfirmDialogComponent (mounted once at app root) renders it.
 *
 * Usage:  if (await this.confirm.ask({ title, message, tone: 'danger' })) { … }
 */
@Injectable({ providedIn: 'root' })
export class ConfirmService {
  readonly request = signal<ConfirmRequest | null>(null);

  ask(options: ConfirmOptions): Promise<boolean> {
    // If a dialog is already open, dismiss it as cancelled before replacing.
    this.request()?.resolve(false);
    return new Promise<boolean>((resolve) => {
      this.request.set({ ...options, resolve });
    });
  }

  /** Resolve the open request — called by the host component. */
  settle(confirmed: boolean): void {
    const req = this.request();
    if (!req) return;
    this.request.set(null);
    req.resolve(confirmed);
  }
}
