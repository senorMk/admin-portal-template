import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonComponent } from '@shared/components/button/button.component';
import { BackOfficeLayoutComponent } from '@shared/components/back-office-layout/back-office-layout.component';
import {
  FeatureFlagRow,
  FlagsAdminService,
} from './flags-admin.service';

@Component({
  selector: 'app-flags-admin',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ButtonComponent,
    BackOfficeLayoutComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-back-office-layout title="Feature Flags">
      <section class="space-y-6 p-8">
        <header class="flex items-center justify-between">
          <div>
            <p class="text-sm text-slate-500">
              Decouple deployment from release. Toggle, ramp, or target by role.
            </p>
          </div>
        </header>

      <form
        [formGroup]="form"
        (ngSubmit)="onCreate()"
        class="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-white p-4 md:grid-cols-12"
      >
        <input
          formControlName="key"
          placeholder="key (e.g. applications.bulk-import)"
          class="md:col-span-4 rounded-md border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          formControlName="description"
          placeholder="description"
          class="md:col-span-6 rounded-md border border-slate-300 px-3 py-2 text-sm"
        />
        <div class="md:col-span-2 flex items-center justify-end">
          <app-button type="submit" [disabled]="form.invalid || busy()">
            Add flag
          </app-button>
        </div>
        @if (error()) {
          <p class="md:col-span-12 text-sm text-red-600">{{ error() }}</p>
        }
      </form>

      <div class="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <table class="min-w-full divide-y divide-slate-200 text-sm">
          <thead class="bg-slate-50 text-left text-slate-600">
            <tr>
              <th class="px-4 py-2 font-medium">Key</th>
              <th class="px-4 py-2 font-medium">Status</th>
              <th class="px-4 py-2 font-medium">Enabled</th>
              <th class="px-4 py-2 font-medium">Rollout %</th>
              <th class="px-4 py-2 font-medium">Owner</th>
              <th class="px-4 py-2 font-medium">Expires</th>
              <th class="px-4 py-2 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200">
            @for (flag of flags(); track flag.key) {
              <tr [class.opacity-60]="flag.status === 'ARCHIVED'">
                <td class="px-4 py-2 font-mono text-xs">{{ flag.key }}</td>
                <td class="px-4 py-2">{{ flag.status }}</td>
                <td class="px-4 py-2">
                  <button
                    type="button"
                    (click)="toggle(flag)"
                    [disabled]="flag.status === 'ARCHIVED' || busy()"
                    class="inline-flex h-6 w-11 items-center rounded-full transition-colors disabled:opacity-50"
                    [class.bg-emerald-500]="flag.enabled"
                    [class.bg-slate-300]="!flag.enabled"
                  >
                    <span
                      class="inline-block h-5 w-5 transform rounded-full bg-white transition-transform"
                      [class.translate-x-5]="flag.enabled"
                      [class.translate-x-0.5]="!flag.enabled"
                    ></span>
                  </button>
                </td>
                <td class="px-4 py-2">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    [value]="flag.rolloutPercent"
                    (change)="onRollout(flag, $event)"
                    [disabled]="flag.status === 'ARCHIVED'"
                    class="w-20 rounded-md border border-slate-300 px-2 py-1 text-sm"
                  />
                </td>
                <td class="px-4 py-2 text-slate-600">{{ flag.owner ?? '—' }}</td>
                <td class="px-4 py-2 text-slate-600">
                  {{ flag.expiresAt ? (flag.expiresAt | date: 'mediumDate') : '—' }}
                </td>
                <td class="px-4 py-2 text-right">
                  @if (flag.status === 'ACTIVE') {
                    <app-button
                      variant="danger"
                      size="sm"
                      (click)="onArchive(flag)"
                      [disabled]="busy()"
                    >
                      Archive
                    </app-button>
                  }
                </td>
              </tr>
            }
            @if (flags().length === 0) {
              <tr>
                <td colspan="7" class="px-4 py-8 text-center text-slate-500">
                  No flags yet.
                </td>
              </tr>
            }
          </tbody>
        </table>
        </div>
      </section>
    </app-back-office-layout>
  `,
})
export class FlagsAdminComponent {
  private readonly api = inject(FlagsAdminService);
  private readonly fb = inject(FormBuilder);

  readonly flags = signal<FeatureFlagRow[]>([]);
  readonly busy = signal(false);
  readonly error = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    key: ['', [Validators.required, Validators.pattern(/^[a-z0-9]+(?:[.\-_][a-z0-9]+)*$/)]],
    description: ['', [Validators.required, Validators.minLength(1)]],
  });

  constructor() {
    void this.refresh();
  }

  async refresh(): Promise<void> {
    try {
      this.flags.set(await this.api.list());
    } catch {
      this.error.set('Failed to load flags');
    }
  }

  async onCreate(): Promise<void> {
    if (this.form.invalid) return;
    this.busy.set(true);
    this.error.set(null);
    try {
      await this.api.create(this.form.getRawValue());
      this.form.reset({ key: '', description: '' });
      await this.refresh();
    } catch (err: unknown) {
      this.error.set(extractError(err) ?? 'Failed to create flag');
    } finally {
      this.busy.set(false);
    }
  }

  async toggle(flag: FeatureFlagRow): Promise<void> {
    this.busy.set(true);
    try {
      await this.api.update(flag.key, { enabled: !flag.enabled });
      await this.refresh();
    } finally {
      this.busy.set(false);
    }
  }

  async onRollout(flag: FeatureFlagRow, event: Event): Promise<void> {
    const value = Number((event.target as HTMLInputElement).value);
    if (Number.isNaN(value) || value < 0 || value > 100) return;
    this.busy.set(true);
    try {
      await this.api.update(flag.key, { rolloutPercent: value });
      await this.refresh();
    } finally {
      this.busy.set(false);
    }
  }

  async onArchive(flag: FeatureFlagRow): Promise<void> {
    if (!confirm(`Archive '${flag.key}'? This disables it for everyone.`)) return;
    this.busy.set(true);
    try {
      await this.api.archive(flag.key);
      await this.refresh();
    } finally {
      this.busy.set(false);
    }
  }
}

function extractError(err: unknown): string | null {
  if (err && typeof err === 'object' && 'error' in err) {
    const body = (err as { error?: { message?: string | string[] } }).error;
    if (body?.message) {
      return Array.isArray(body.message) ? body.message.join(', ') : body.message;
    }
  }
  return null;
}
