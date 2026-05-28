import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { BackOfficeLayoutComponent } from '@shared/components/back-office-layout/back-office-layout.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import { CheckboxComponent } from '@shared/components/checkbox/checkbox.component';
import {
  BulkAction,
  BulkActionBarComponent,
} from '@shared/components/bulk-action-bar/bulk-action-bar.component';
import {
  FilterBarComponent,
  FilterChip,
} from '@shared/components/filter-bar/filter-bar.component';
import { PillComponent, PillTone } from '@shared/components/pill/pill.component';
import { PaginationFooterComponent } from '@shared/components/pagination-footer/pagination-footer.component';
import { InviteUserDialogComponent } from './invite-user-dialog.component';
import {
  StaffRole,
  StaffUserRow,
  UsersAdminService,
} from './users-admin.service';

interface DisplayRow {
  id: string;
  name: string;
  email: string;
  roleLabel: string;
  status: 'Active' | 'Suspended';
  lastLogin: string;
  joined: string;
}

const ROLE_LABELS: Record<StaffRole, string> = {
  ADMIN: 'Admin',
  STAFF: 'Staff',
  VIEWER: 'Viewer',
};

const BULK_ACTIONS: BulkAction[] = [
  { key: 'suspend', label: 'Suspend', tone: 'danger' },
  { key: 'reactivate', label: 'Reactivate', tone: 'success' },
];

@Component({
  selector: 'app-users-admin',
  standalone: true,
  imports: [
    BackOfficeLayoutComponent,
    ButtonComponent,
    CheckboxComponent,
    BulkActionBarComponent,
    FilterBarComponent,
    PillComponent,
    PaginationFooterComponent,
    InviteUserDialogComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-back-office-layout title="Users Admin">
      <div class="px-8 py-6 flex items-center justify-between">
        <p class="text-[13px] text-slate-500">
          {{ users().length }} {{ users().length === 1 ? 'user' : 'users' }}
        </p>
        <app-button variant="primary" (click)="openInvite()">Invite User</app-button>
      </div>

      <section
        class="bg-white rounded-lg border border-slate-200 mx-8 my-6 overflow-hidden"
      >
        <app-filter-bar
          [chips]="chips"
          [activeChip]="activeChip()"
          (chipChange)="activeChip.set($event)"
          [searchPlaceholder]="'Search users…'"
          [searchQuery]="searchQuery()"
          (searchQueryChange)="searchQuery.set($event)"
        />

        @if (selectedCount() > 0) {
          <app-bulk-action-bar
            [selectedCount]="selectedCount()"
            [actions]="bulkActions"
            (actionClick)="onBulkAction($event)"
            (clear)="clearSelection()"
          />
        }

        <div
          class="grid grid-cols-[40px,1fr,1.3fr,1.2fr,0.8fr,1fr,1fr] gap-x-4 px-5 py-2 text-[11px] font-medium uppercase tracking-wider text-slate-500 bg-slate-50 border-y border-slate-200 items-center"
        >
          <span>
            <app-checkbox
              [checked]="allOnPageSelected()"
              (checkedChange)="toggleAll($event)"
              [ariaLabel]="'Select all'"
            />
          </span>
          <span>Name</span>
          <span>Email</span>
          <span>Role</span>
          <span>Status</span>
          <span>Last Login</span>
          <span>Joined</span>
        </div>

        @if (loading()) {
          <div class="py-12 text-center text-[13px] text-slate-500">Loading…</div>
        } @else if (loadError()) {
          <div class="py-12 text-center text-[13px] text-red-600">
            {{ loadError() }}
          </div>
        } @else if (visibleRows().length === 0) {
          <div class="py-12 text-center text-[13px] text-slate-500">
            {{ searchQuery() ? 'No users match your search' : 'No users yet' }}
          </div>
        } @else {
          @for (row of visibleRows(); track row.id) {
            <div
              class="grid grid-cols-[40px,1fr,1.3fr,1.2fr,0.8fr,1fr,1fr] gap-x-4 px-5 py-3 items-center border-b border-slate-100 last:border-0"
              [class.bg-slate-50]="isSelected(row.id)"
            >
              <span>
                <app-checkbox
                  [checked]="isSelected(row.id)"
                  (checkedChange)="toggleRow(row.id)"
                  [ariaLabel]="'Select ' + row.name"
                />
              </span>
              <span class="text-[13px] font-semibold text-navy-950">
                {{ row.name }}
              </span>
              <span class="text-[13px] text-slate-700">{{ row.email }}</span>
              <span>
                <app-pill tone="neutral">{{ row.roleLabel }}</app-pill>
              </span>
              <span>
                <app-pill [tone]="statusTone(row.status)">
                  {{ row.status }}
                </app-pill>
              </span>
              <span class="text-[13px] text-slate-500">{{ row.lastLogin }}</span>
              <span class="text-[13px] text-slate-500">{{ row.joined }}</span>
            </div>
          }
        }

        <app-pagination-footer
          [currentPage]="currentPage()"
          [pageSize]="10"
          [total]="visibleRows().length"
          (pageChange)="currentPage.set($event)"
        />
      </section>
    </app-back-office-layout>

    @if (showInvite()) {
      <app-invite-user-dialog
        (close)="closeInvite()"
        (invited)="onInvited()"
      />
    }
  `,
})
export class UsersAdminComponent {
  private readonly api = inject(UsersAdminService);

  readonly chips: FilterChip[] = [
    { key: 'all', label: 'All' },
    { key: 'ADMIN', label: 'Admin' },
    { key: 'STAFF', label: 'Staff' },
    { key: 'VIEWER', label: 'Viewer' },
  ];

  readonly bulkActions = BULK_ACTIONS;

  readonly users = signal<StaffUserRow[]>([]);
  readonly loading = signal(true);
  readonly loadError = signal<string | null>(null);

  readonly activeChip = signal('all');
  readonly searchQuery = signal('');
  readonly currentPage = signal(1);
  readonly showInvite = signal(false);
  readonly selected = signal<Set<string>>(new Set());

  readonly visibleRows = computed<DisplayRow[]>(() => {
    const chip = this.activeChip();
    const q = this.searchQuery().trim().toLowerCase();
    return this.users()
      .filter((u) => (chip === 'all' ? true : u.staffProfile?.role === chip))
      .filter((u) => {
        if (!q) return true;
        const name = u.staffProfile?.fullName?.toLowerCase() ?? '';
        return u.email.toLowerCase().includes(q) || name.includes(q);
      })
      .map((u) => this.toDisplayRow(u));
  });

  readonly selectedCount = computed(() => this.selected().size);

  readonly allOnPageSelected = computed(() => {
    const visible = this.visibleRows();
    if (visible.length === 0) return false;
    const sel = this.selected();
    return visible.every((r) => sel.has(r.id));
  });

  constructor() {
    void this.refresh();
  }

  async refresh(): Promise<void> {
    this.loading.set(true);
    this.loadError.set(null);
    try {
      this.users.set(await this.api.list());
    } catch {
      this.loadError.set('Failed to load users');
    } finally {
      this.loading.set(false);
    }
  }

  isSelected(id: string): boolean {
    return this.selected().has(id);
  }

  toggleRow(id: string): void {
    this.selected.update((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  toggleAll(checked: boolean): void {
    if (checked) {
      const ids = this.visibleRows().map((r) => r.id);
      this.selected.set(new Set(ids));
    } else {
      this.selected.set(new Set());
    }
  }

  clearSelection(): void {
    this.selected.set(new Set());
  }

  async onBulkAction(key: string): Promise<void> {
    const ids = Array.from(this.selected());
    if (ids.length === 0) return;
    const ok =
      key === 'suspend'
        ? confirm(`Suspend ${ids.length} user(s)? They will not be able to sign in.`)
        : key === 'reactivate'
          ? confirm(`Reactivate ${ids.length} user(s)?`)
          : false;
    if (!ok) return;
    const op =
      key === 'suspend'
        ? (id: string) => this.api.deactivate(id)
        : (id: string) => this.api.reactivate(id);
    try {
      await Promise.all(ids.map((id) => op(id)));
      this.clearSelection();
      await this.refresh();
    } catch {
      this.loadError.set('Bulk action failed; try again.');
    }
  }

  openInvite(): void {
    this.showInvite.set(true);
  }

  closeInvite(): void {
    this.showInvite.set(false);
  }

  async onInvited(): Promise<void> {
    await this.refresh();
  }

  statusTone(status: DisplayRow['status']): PillTone {
    return status === 'Active' ? 'approved' : 'declined';
  }

  private toDisplayRow(u: StaffUserRow): DisplayRow {
    const role = u.staffProfile?.role;
    return {
      id: u.id,
      name: u.staffProfile?.fullName ?? '—',
      email: u.email,
      roleLabel: role ? ROLE_LABELS[role] : '—',
      status: u.status === 'ACTIVE' ? 'Active' : 'Suspended',
      lastLogin: u.lastLoginAt ? formatRelative(u.lastLoginAt) : 'Never',
      joined: formatDate(u.createdAt),
    };
  }
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  });
}

function formatRelative(iso: string): string {
  const ms = Date.now() - new Date(iso).getTime();
  const min = Math.floor(ms / 60_000);
  if (min < 1) return 'Just now';
  if (min < 60) return `${min} min ago`;
  const hrs = Math.floor(min / 60);
  if (hrs < 24) return `${hrs} hr ago`;
  const days = Math.floor(hrs / 24);
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return formatDate(iso);
}
