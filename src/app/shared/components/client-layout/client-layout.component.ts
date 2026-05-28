import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  Input,
  inject,
  signal,
} from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import {
  LucideAngularModule,
  LayoutDashboard,
  LogOut,
} from 'lucide-angular';
import { AuthService } from '@core/auth/auth.service';

type LucideIconData = typeof LayoutDashboard;

interface NavItem {
  label: string;
  route: string;
  icon: LucideIconData;
  exact: boolean;
}

const COMPANY_NAME = 'Your Company';
const PRODUCT_NAME = 'Admin Portal';

@Component({
  selector: 'app-client-layout',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col h-screen bg-slate-50">
      <header
        class="flex-none bg-white border-b border-slate-200 px-6 lg:px-10"
      >
        <div class="h-16 flex items-center justify-between gap-6">
          <a routerLink="/app/dashboard" class="flex items-center gap-2.5">
            <img
              src="assets/brand/logo-mark.png"
              alt=""
              class="w-7 h-7 select-none flex-none"
            />
            <div class="flex flex-col leading-tight">
              <span class="text-[15px] font-bold text-navy-950">{{ product }}</span>
              <span class="text-[11px] font-medium text-slate-400">
                Client Portal
              </span>
            </div>
          </a>

          <nav class="hidden md:flex items-center gap-1">
            @for (item of navItems; track item.route) {
              <a
                [routerLink]="item.route"
                routerLinkActive="bg-slate-100 text-navy-950 font-semibold"
                [routerLinkActiveOptions]="{ exact: item.exact }"
                class="flex items-center gap-2 px-3 py-2 rounded-md text-[13px] font-medium text-slate-600 hover:bg-slate-50 transition-colors"
              >
                <lucide-angular
                  [img]="item.icon"
                  class="w-4 h-4 stroke-[2]"
                ></lucide-angular>
                <span>{{ item.label }}</span>
              </a>
            }
          </nav>

          @if (user(); as u) {
            <div class="relative flex-none">
              <button
                type="button"
                (click)="toggleMenu()"
                [attr.aria-expanded]="menuOpen()"
                aria-haspopup="true"
                class="w-9 h-9 rounded-full bg-navy-900 hover:bg-navy-800 flex items-center justify-center text-white text-[12px] font-bold transition-colors"
                [attr.aria-label]="'Account menu for ' + u.email"
              >
                {{ initials(u.email) }}
              </button>
              @if (menuOpen()) {
                <div
                  class="absolute right-0 top-11 w-56 bg-white rounded-lg border border-slate-200 shadow-lg overflow-hidden z-20"
                  role="menu"
                >
                  <div class="px-4 py-3 border-b border-slate-100">
                    <div class="text-[13px] font-semibold text-navy-950 truncate">
                      {{ u.email }}
                    </div>
                    <div class="text-[11px] text-slate-500 mt-0.5">Client</div>
                  </div>
                  <button
                    type="button"
                    role="menuitem"
                    (click)="logout()"
                    class="w-full flex items-center gap-2.5 px-4 py-2.5 text-[13px] text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    <lucide-angular
                      [img]="logOutIcon"
                      class="w-4 h-4 stroke-[2]"
                    ></lucide-angular>
                    <span>Sign out</span>
                  </button>
                </div>
              }
            </div>
          }
        </div>

        <nav class="md:hidden flex items-center gap-1 pb-2 -mt-1 overflow-x-auto">
          @for (item of navItems; track item.route) {
            <a
              [routerLink]="item.route"
              routerLinkActive="bg-slate-100 text-navy-950 font-semibold"
              [routerLinkActiveOptions]="{ exact: item.exact }"
              class="flex items-center gap-2 px-3 py-2 rounded-md text-[13px] font-medium text-slate-600 hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              <lucide-angular
                [img]="item.icon"
                class="w-4 h-4 stroke-[2]"
              ></lucide-angular>
              <span>{{ item.label }}</span>
            </a>
          }
        </nav>
      </header>

      <main class="flex-1 overflow-y-auto">
        @if (title) {
          <div class="px-6 lg:px-10 pt-8 pb-2">
            <h1 class="text-[22px] font-semibold text-navy-950">{{ title }}</h1>
          </div>
        }
        <ng-content />
      </main>

      <footer
        class="flex-none h-12 px-6 lg:px-10 flex items-center justify-between bg-white border-t border-slate-200"
      >
        <span class="text-[12px] text-slate-500">
          © {{ year }} {{ company }}. All rights reserved.
        </span>
        <span class="text-[12px] font-medium text-slate-400">
          {{ product }}
        </span>
      </footer>
    </div>
  `,
})
export class ClientLayoutComponent {
  /** Optional page heading rendered above the projected content. */
  @Input() title = '';

  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly host = inject(ElementRef<HTMLElement>);

  readonly user = this.auth.user;
  readonly menuOpen = signal(false);

  protected readonly logOutIcon = LogOut;
  readonly year = new Date().getFullYear();
  readonly company = COMPANY_NAME;
  readonly product = PRODUCT_NAME;

  readonly navItems: NavItem[] = [
    { label: 'Dashboard', route: '/app/dashboard', icon: LayoutDashboard, exact: true },
  ];

  toggleMenu(): void {
    this.menuOpen.update((v) => !v);
  }

  async logout(): Promise<void> {
    this.menuOpen.set(false);
    this.auth.logout();
    await this.router.navigateByUrl('/sign-in');
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.menuOpen()) return;
    if (!this.host.nativeElement.contains(event.target as Node)) {
      this.menuOpen.set(false);
    }
  }

  initials(email: string): string {
    const local = email.split('@')[0] ?? '';
    const parts = local.split(/[._-]/).filter(Boolean);
    if (parts.length === 0) return '?';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
}
