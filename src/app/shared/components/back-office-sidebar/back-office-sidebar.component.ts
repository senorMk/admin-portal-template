import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  LucideAngularModule,
  LayoutDashboard,
  Users,
  Flag,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-angular';

type LucideIconData = typeof LayoutDashboard;
import { AuthService } from '@core/auth/auth.service';

interface NavItem {
  label: string;
  route: string;
  icon: LucideIconData;
  /** When set, item is only visible to users whose role is in this list. Empty/undefined = all staff. */
  roles?: readonly string[];
}

const ALL_STAFF: readonly string[] = [];
const COLLAPSED_KEY = 'app.backOfficeSidebar.collapsed';
const PRODUCT_NAME = 'Admin Portal';

@Component({
  selector: 'app-back-office-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <aside
      class="h-screen bg-navy-900 text-white flex flex-col transition-[width] duration-200 ease-out"
      [class.w-60]="!collapsed()"
      [class.w-[72px]]="collapsed()"
      [class.p-6]="!collapsed()"
      [class.p-3]="collapsed()"
    >
      <div
        class="flex items-center mb-6"
        [class.justify-between]="!collapsed()"
        [class.justify-center]="collapsed()"
      >
        <a
          routerLink="/app/staff/dashboard"
          class="flex items-center gap-2.5"
          [attr.title]="collapsed() ? product + ' Back Office' : null"
        >
          <img
            src="assets/brand/logo-mark-on-dark.png"
            alt=""
            class="w-7 h-7 select-none flex-shrink-0"
          />
          @if (!collapsed()) {
            <div class="flex flex-col leading-tight">
              <span class="text-[15px] font-bold text-white">{{ product }}</span>
              <span class="text-[11px] font-medium text-slate-400">Back Office</span>
            </div>
          }
        </a>
        @if (!collapsed()) {
          <button
            type="button"
            (click)="toggle()"
            class="text-slate-400 hover:text-white transition-colors p-1 -mr-1"
            aria-label="Collapse sidebar"
            title="Collapse sidebar"
          >
            <lucide-angular [img]="closeIcon" class="w-4 h-4"></lucide-angular>
          </button>
        }
      </div>

      @if (collapsed()) {
        <button
          type="button"
          (click)="toggle()"
          class="text-slate-400 hover:text-white transition-colors p-2 mb-4 self-center rounded-md hover:bg-navy-800"
          aria-label="Expand sidebar"
          title="Expand sidebar"
        >
          <lucide-angular [img]="openIcon" class="w-4 h-4"></lucide-angular>
        </button>
      }

      <nav class="flex flex-col gap-6 flex-1">
        @if (workspace().length > 0) {
          <div class="flex flex-col">
            @if (!collapsed()) {
              <span class="text-[11px] font-medium uppercase tracking-wider text-slate-500 mb-2">
                Workspace
              </span>
            }
            <ul class="flex flex-col gap-0.5">
              @for (item of workspace(); track item.route) {
                <li>
                  <a
                    [routerLink]="item.route"
                    routerLinkActive="bg-navy-800 text-white font-semibold"
                    [routerLinkActiveOptions]="{ exact: false }"
                    [attr.title]="collapsed() ? item.label : null"
                    class="flex items-center gap-3 rounded-md text-[13px] font-medium text-slate-300 hover:bg-navy-800 transition-colors"
                    [class.px-3]="!collapsed()"
                    [class.py-2]="!collapsed()"
                    [class.justify-center]="collapsed()"
                    [class.h-10]="collapsed()"
                  >
                    <lucide-angular
                      [img]="item.icon"
                      class="w-4 h-4 stroke-[2] flex-shrink-0"
                    ></lucide-angular>
                    @if (!collapsed()) {
                      <span>{{ item.label }}</span>
                    }
                  </a>
                </li>
              }
            </ul>
          </div>
        }

        @if (admin().length > 0) {
          <div class="flex flex-col">
            @if (!collapsed()) {
              <span class="text-[11px] font-medium uppercase tracking-wider text-slate-500 mb-2">
                Admin
              </span>
            } @else {
              <div class="border-t border-navy-800 my-1"></div>
            }
            <ul class="flex flex-col gap-0.5">
              @for (item of admin(); track item.route) {
                <li>
                  <a
                    [routerLink]="item.route"
                    routerLinkActive="bg-navy-800 text-white font-semibold"
                    [routerLinkActiveOptions]="{ exact: false }"
                    [attr.title]="collapsed() ? item.label : null"
                    class="flex items-center gap-3 rounded-md text-[13px] font-medium text-slate-300 hover:bg-navy-800 transition-colors"
                    [class.px-3]="!collapsed()"
                    [class.py-2]="!collapsed()"
                    [class.justify-center]="collapsed()"
                    [class.h-10]="collapsed()"
                  >
                    <lucide-angular
                      [img]="item.icon"
                      class="w-4 h-4 stroke-[2] flex-shrink-0"
                    ></lucide-angular>
                    @if (!collapsed()) {
                      <span>{{ item.label }}</span>
                    }
                  </a>
                </li>
              }
            </ul>
          </div>
        }
      </nav>

      @if (user(); as u) {
        <div
          class="flex items-center gap-2.5 p-2 rounded-md bg-navy-900"
          [class.justify-center]="collapsed()"
          [attr.title]="collapsed() ? displayName(u.email) + ' — ' + formatRole(u.role) : null"
        >
          <div
            class="w-8 h-8 rounded-full bg-navy-800 flex items-center justify-center text-white text-[12px] font-bold flex-shrink-0"
          >
            {{ initials(u.email) }}
          </div>
          @if (!collapsed()) {
            <div class="flex flex-col leading-tight min-w-0">
              <span class="text-[13px] font-semibold text-white truncate">
                {{ displayName(u.email) }}
              </span>
              <span class="text-[11px] font-medium text-slate-400 truncate">
                {{ formatRole(u.role) }}
              </span>
            </div>
          }
        </div>
      }
    </aside>
  `,
})
export class BackOfficeSidebarComponent {
  private readonly auth = inject(AuthService);
  readonly user = this.auth.user;

  readonly collapsed = signal<boolean>(this.readPersisted());
  protected readonly closeIcon = PanelLeftClose;
  protected readonly openIcon = PanelLeftOpen;
  readonly product = PRODUCT_NAME;

  private readonly workspaceItems: NavItem[] = [
    { label: 'Dashboard', route: '/app/staff/dashboard', icon: LayoutDashboard, roles: ALL_STAFF },
  ];

  private readonly adminItems: NavItem[] = [
    { label: 'Users', route: '/app/admin/users', icon: Users, roles: ['ADMIN'] },
    { label: 'Feature Flags', route: '/app/admin/flags', icon: Flag, roles: ['ADMIN'] },
  ];

  readonly workspace = computed(() => this.filter(this.workspaceItems));
  readonly admin = computed(() => this.filter(this.adminItems));

  toggle(): void {
    const next = !this.collapsed();
    this.collapsed.set(next);
    try {
      localStorage.setItem(COLLAPSED_KEY, next ? '1' : '0');
    } catch {
      // ignore (private mode / storage disabled)
    }
  }

  private readPersisted(): boolean {
    try {
      return localStorage.getItem(COLLAPSED_KEY) === '1';
    } catch {
      return false;
    }
  }

  private filter(items: NavItem[]): NavItem[] {
    const role = this.user()?.role;
    return items.filter((item) => {
      if (!item.roles || item.roles.length === 0) return true;
      return role ? item.roles.includes(role) : false;
    });
  }

  initials(email: string): string {
    const local = email.split('@')[0] ?? '';
    const parts = local.split(/[._-]/).filter(Boolean);
    if (parts.length === 0) return '?';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  displayName(email: string): string {
    const local = email.split('@')[0] ?? email;
    return local
      .split(/[._-]/)
      .map((p) => (p ? p[0].toUpperCase() + p.slice(1) : ''))
      .join(' ');
  }

  formatRole(role: string | undefined): string {
    if (!role) return 'Staff';
    return role
      .split('_')
      .map((p) => p[0] + p.slice(1).toLowerCase())
      .join(' ');
  }
}
