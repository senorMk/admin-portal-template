import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  inject,
} from '@angular/core';
import { ButtonComponent } from '@shared/components/button/button.component';
import { ConfirmService } from '@shared/services/confirm.service';

/**
 * Renders the app-wide confirmation dialog driven by ConfirmService.
 * Mount once at the app root (alongside app-toast-container).
 */
@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (request(); as req) {
      <div
        class="fixed inset-0 z-[70] flex items-center justify-center bg-navy-950/40 p-4"
        (click)="onBackdropClick($event)"
      >
        <div
          class="bg-white rounded-lg shadow-xl w-[420px] max-w-full flex flex-col"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="confirm-dialog-title"
          aria-describedby="confirm-dialog-message"
        >
          <div class="px-6 pt-5 pb-4">
            <h2
              id="confirm-dialog-title"
              class="text-[16px] font-semibold text-navy-950"
            >
              {{ req.title }}
            </h2>
            <p
              id="confirm-dialog-message"
              class="mt-2 text-[13px] text-slate-600 leading-relaxed"
            >
              {{ req.message }}
            </p>
          </div>
          <footer
            class="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-100"
          >
            <app-button variant="secondary" type="button" (click)="settle(false)">
              {{ req.cancelLabel ?? 'Cancel' }}
            </app-button>
            <app-button
              [variant]="req.tone === 'danger' ? 'danger' : 'primary'"
              type="button"
              (click)="settle(true)"
            >
              {{ req.confirmLabel ?? 'Confirm' }}
            </app-button>
          </footer>
        </div>
      </div>
    }
  `,
})
export class ConfirmDialogComponent {
  private readonly service = inject(ConfirmService);
  readonly request = this.service.request;

  settle(confirmed: boolean): void {
    this.service.settle(confirmed);
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) this.service.settle(false);
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.request()) this.service.settle(false);
  }
}
