import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  HostListener,
  Input,
  Output,
} from '@angular/core';
import { LucideAngularModule, X } from 'lucide-angular';

export type ModalSize = 'sm' | 'md' | 'lg';

const SIZES: Record<ModalSize, string> = {
  sm: 'w-[420px]',
  md: 'w-[560px]',
  lg: 'w-[760px]',
};

/**
 * Headless modal overlay. Mount inline where used; toggle via `open`.
 * Projected content is the scrollable body — include any action buttons in it.
 */
@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (open) {
      <div
        class="fixed inset-0 z-[70] flex items-center justify-center bg-navy-950/40 p-4"
        (click)="onBackdropClick($event)"
      >
        <div
          class="bg-white rounded-lg shadow-xl flex flex-col max-h-[calc(100vh-2rem)] max-w-full"
          [class]="sizeClass"
          role="dialog"
          aria-modal="true"
          [attr.aria-label]="title || null"
        >
          @if (title) {
            <header
              class="flex items-center justify-between gap-4 px-6 pt-5 pb-4 border-b border-slate-100"
            >
              <h2 class="text-[16px] font-semibold text-navy-950">
                {{ title }}
              </h2>
              <button
                type="button"
                (click)="requestClose()"
                aria-label="Close"
                class="text-slate-400 hover:text-slate-700 transition-colors"
              >
                <lucide-angular [img]="closeIcon" class="w-4 h-4"></lucide-angular>
              </button>
            </header>
          }
          <div class="px-6 py-5 overflow-y-auto">
            <ng-content />
          </div>
        </div>
      </div>
    }
  `,
})
export class ModalComponent {
  @Input() open = false;
  @Input() title = '';
  @Input() size: ModalSize = 'md';
  @Input() closeOnBackdrop = true;

  @Output() readonly openChange = new EventEmitter<boolean>();
  @Output() readonly closed = new EventEmitter<void>();

  protected readonly closeIcon = X;

  get sizeClass(): string {
    return SIZES[this.size];
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target !== event.currentTarget) return;
    if (this.closeOnBackdrop) this.requestClose();
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.open) this.requestClose();
  }

  requestClose(): void {
    this.open = false;
    this.openChange.emit(false);
    this.closed.emit();
  }
}
