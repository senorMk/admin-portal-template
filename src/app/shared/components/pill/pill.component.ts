import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

export type PillTone =
  | 'approved'
  | 'in-review'
  | 'pending'
  | 'declined'
  | 'neutral';

const TONES: Record<PillTone, string> = {
  approved: 'bg-green-100 text-green-800',
  'in-review': 'bg-blue-100 text-blue-800',
  pending: 'bg-amber-100 text-amber-800',
  declined: 'bg-red-100 text-red-800',
  neutral: 'bg-slate-100 text-slate-700',
};

@Component({
  selector: 'app-pill',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap"
      [class]="TONES[tone]"
    >
      <ng-content />
    </span>
  `,
})
export class PillComponent {
  @Input() tone: PillTone = 'neutral';
  protected readonly TONES = TONES;
}
