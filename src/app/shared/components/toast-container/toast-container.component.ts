import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {
  LucideAngularModule,
  CheckCircle2,
  AlertCircle,
  Info,
  X,
} from 'lucide-angular';
import { Toast, ToastService, ToastTone } from '@shared/services/toast.service';

const TONE_STYLES: Record<
  ToastTone,
  { bar: string; icon: string; iconBg: string }
> = {
  success: { bar: 'border-l-green-500', icon: 'text-green-600', iconBg: 'bg-green-50' },
  error: { bar: 'border-l-red-500', icon: 'text-red-600', iconBg: 'bg-red-50' },
  info: { bar: 'border-l-blue-500', icon: 'text-blue-600', iconBg: 'bg-blue-50' },
};

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="fixed top-4 right-4 z-[60] flex flex-col gap-2 w-80 max-w-[calc(100vw-32px)]"
      role="status"
      aria-live="polite"
    >
      @for (t of toasts(); track t.id) {
        <div
          class="bg-white rounded-lg border border-slate-200 border-l-4 shadow-md flex items-start gap-3 p-3"
          [class]="styles(t.tone).bar"
        >
          <div
            class="w-7 h-7 rounded-full flex items-center justify-center flex-none"
            [class]="styles(t.tone).iconBg"
          >
            <lucide-angular
              [img]="iconFor(t.tone)"
              class="w-4 h-4 stroke-[2]"
              [class]="styles(t.tone).icon"
            ></lucide-angular>
          </div>
          <p class="flex-1 text-[13px] text-navy-950 leading-snug pt-1">
            {{ t.message }}
          </p>
          <button
            type="button"
            (click)="dismiss(t.id)"
            class="text-slate-400 hover:text-slate-600 transition-colors flex-none"
            aria-label="Dismiss"
          >
            <lucide-angular [img]="closeIcon" class="w-4 h-4 stroke-[2]"></lucide-angular>
          </button>
        </div>
      }
    </div>
  `,
})
export class ToastContainerComponent {
  private readonly service = inject(ToastService);
  readonly toasts = this.service.toasts;

  protected readonly closeIcon = X;
  protected readonly successIcon = CheckCircle2;
  protected readonly errorIcon = AlertCircle;
  protected readonly infoIcon = Info;

  styles(tone: ToastTone) {
    return TONE_STYLES[tone];
  }

  iconFor(tone: ToastTone) {
    if (tone === 'success') return this.successIcon;
    if (tone === 'error') return this.errorIcon;
    return this.infoIcon;
  }

  dismiss(id: Toast['id']): void {
    this.service.dismiss(id);
  }
}
