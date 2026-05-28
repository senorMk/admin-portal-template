import {
  ChangeDetectionStrategy,
  Component,
} from '@angular/core';
import { ClientLayoutComponent } from '@shared/components/client-layout/client-layout.component';
import { KpiCardComponent } from '@shared/components/kpi-card/kpi-card.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [ClientLayoutComponent, KpiCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-client-layout [title]="'Dashboard'">
      <div class="px-6 lg:px-10 py-6 flex flex-col gap-6">
        <p class="text-[13px] text-slate-500 -mt-2">
          Welcome. This is a placeholder dashboard — wire it up to your data.
        </p>

        <div class="flex flex-col sm:flex-row gap-4">
          <app-kpi-card label="KPI one" value="0" subtext="Placeholder"></app-kpi-card>
          <app-kpi-card label="KPI two" value="0" subtext="Placeholder"></app-kpi-card>
          <app-kpi-card label="KPI three" value="0" subtext="Placeholder"></app-kpi-card>
          <app-kpi-card label="KPI four" value="0" subtext="Placeholder"></app-kpi-card>
        </div>

        <section class="rounded-lg border border-slate-200 bg-white overflow-hidden">
          <header class="px-5 py-3.5 border-b border-slate-200">
            <h2 class="text-[14px] font-semibold text-navy-950">Recent activity</h2>
          </header>
          <div class="px-6 py-12 text-center text-[13px] text-slate-500">
            No data yet.
          </div>
        </section>
      </div>
    </app-client-layout>
  `,
})
export class DashboardComponent {}
