import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BackOfficeSidebarComponent } from '../back-office-sidebar/back-office-sidebar.component';
import { BackOfficeTopBarComponent } from '../back-office-topbar/back-office-topbar.component';
import { BackOfficeFooterComponent } from '../back-office-footer/back-office-footer.component';

@Component({
  selector: 'app-back-office-layout',
  standalone: true,
  imports: [
    BackOfficeSidebarComponent,
    BackOfficeTopBarComponent,
    BackOfficeFooterComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex h-screen bg-slate-50">
      <app-back-office-sidebar />
      <div class="flex flex-col flex-1 min-w-0">
        <app-back-office-topbar [title]="title" />
        <main class="flex-1 overflow-y-auto">
          <ng-content />
        </main>
        <app-back-office-footer />
      </div>
    </div>
  `,
})
export class BackOfficeLayoutComponent {
  @Input({ required: true }) title!: string;
}
