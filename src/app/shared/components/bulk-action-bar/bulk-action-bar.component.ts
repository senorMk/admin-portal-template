import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';

export interface BulkAction {
  key: string;
  label: string;
  tone?: 'success' | 'neutral' | 'danger';
}

const TONES: Record<NonNullable<BulkAction['tone']>, string> = {
  success: 'bg-green-500 hover:bg-green-600 text-white',
  neutral: 'bg-navy-800 hover:bg-navy-700 text-white',
  danger: 'bg-red-600 hover:bg-red-700 text-white',
};

@Component({
  selector: 'app-bulk-action-bar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="flex items-center justify-between h-14 px-5 bg-navy-900 text-white"
    >
      <span class="text-[13px] font-semibold">{{ selectedCount }} selected</span>
      <div class="flex items-center gap-2">
        @for (action of actions; track action.key) {
          <button
            type="button"
            (click)="actionClick.emit(action.key)"
            class="px-4 h-8 rounded-md text-[12px] font-semibold transition-colors"
            [class]="toneClass(action)"
          >
            {{ action.label }}
          </button>
        }
        <button
          type="button"
          (click)="clear.emit()"
          class="ml-2 text-[13px] font-medium text-slate-400 hover:text-white"
        >
          Clear
        </button>
      </div>
    </div>
  `,
})
export class BulkActionBarComponent {
  @Input({ required: true }) selectedCount!: number;
  @Input() actions: BulkAction[] = [];

  @Output() readonly actionClick = new EventEmitter<string>();
  @Output() readonly clear = new EventEmitter<void>();

  toneClass(action: BulkAction): string {
    return TONES[action.tone ?? 'neutral'];
  }
}
