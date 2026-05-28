import { ChangeDetectionStrategy, Component } from '@angular/core';

const APP_VERSION = '0.1.0';
const PRODUCT_NAME = 'Admin Portal';
const COMPANY_NAME = 'Your Company';

@Component({
  selector: 'app-back-office-footer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer
      class="h-12 px-8 flex items-center justify-between bg-white border-t border-slate-200"
    >
      <span class="text-[12px] text-slate-500">
        © {{ year }} {{ company }}. All rights reserved.
      </span>
      <span class="text-[12px] font-medium text-slate-400">
        {{ product }} · v{{ version }}
      </span>
    </footer>
  `,
})
export class BackOfficeFooterComponent {
  readonly year = new Date().getFullYear();
  readonly version = APP_VERSION;
  readonly product = PRODUCT_NAME;
  readonly company = COMPANY_NAME;
}
