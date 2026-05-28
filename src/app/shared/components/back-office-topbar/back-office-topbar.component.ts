import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  Input,
  inject,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import { LucideAngularModule, Bell, LogOut, User } from 'lucide-angular';
import { AuthService } from '@core/auth/auth.service';

@Component({
  selector: 'app-back-office-topbar',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header
      class="h-16 px-8 flex items-center justify-between bg-white border-b border-slate-200"
    >
      <h1 class="text-[22px] font-semibold text-navy-950">{{ title }}</h1>
      <div class="flex items-center gap-3">
        <button
          type="button"
          class="w-8 h-8 rounded-md bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors"
          aria-label="Notifications"
        >
          <lucide-angular [img]="bellIcon" class="w-4 h-4 stroke-[2]"></lucide-angular>
        </button>
        @if (user(); as u) {
          <div class="relative">
            <button
              type="button"
              (click)="toggleMenu()"
              [attr.aria-expanded]="menuOpen()"
              [attr.aria-haspopup]="true"
              class="w-8 h-8 rounded-full bg-navy-900 hover:bg-navy-800 flex items-center justify-center text-white text-[12px] font-bold transition-colors"
              [attr.aria-label]="'Account menu for ' + u.email"
            >
              {{ initials(u.email) }}
            </button>
            @if (menuOpen()) {
              <div
                class="absolute right-0 top-10 w-56 bg-white rounded-lg border border-slate-200 shadow-lg overflow-hidden z-10"
                role="menu"
              >
                <div class="px-4 py-3 border-b border-slate-100">
                  <div class="text-[13px] font-semibold text-navy-950 truncate">
                    {{ u.email }}
                  </div>
                  <div class="text-[11px] text-slate-500 mt-0.5">
                    {{ formatRole(u.role) }}
                  </div>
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
    </header>
  `,
})
export class BackOfficeTopBarComponent {
  @Input({ required: true }) title!: string;
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly host = inject(ElementRef<HTMLElement>);

  readonly user = this.auth.user;
  readonly menuOpen = signal(false);
  protected readonly bellIcon = Bell;
  protected readonly logOutIcon = LogOut;
  protected readonly userIcon = User;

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

  formatRole(role: string | undefined): string {
    if (!role) return 'Staff';
    return role
      .split('_')
      .map((p) => p[0] + p.slice(1).toLowerCase())
      .join(' ');
  }
}
