import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

@Component({
  selector: 'app-kpi-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="flex-1 bg-white rounded-lg border border-slate-200 px-5 py-5 flex flex-col gap-1"
    >
      <span
        class="text-[11px] font-medium uppercase tracking-wider text-slate-500"
      >
        {{ label }}
      </span>
      <span class="text-[28px] font-bold text-navy-950 leading-tight">
        {{ value }}
      </span>
      <span class="text-[12px] text-slate-500">{{ subtext }}</span>
    </div>
  `,
})
export class KpiCardComponent {
  @Input({ required: true }) label!: string;
  @Input({ required: true }) value!: string;
  @Input() subtext = '';
}
