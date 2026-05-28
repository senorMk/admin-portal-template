import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  HostListener,
  Output,
  inject,
  signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideAngularModule, X, Copy, Check } from 'lucide-angular';
import { ButtonComponent } from '@shared/components/button/button.component';
import { ToastService } from '@shared/services/toast.service';
import {
  InviteUserPayload,
  StaffRole,
  UsersAdminService,
} from './users-admin.service';

interface RoleOption {
  value: StaffRole;
  label: string;
}

const ROLES: RoleOption[] = [
  { value: 'ADMIN', label: 'Admin' },
  { value: 'STAFF', label: 'Staff' },
  { value: 'VIEWER', label: 'Viewer' },
];

@Component({
  selector: 'app-invite-user-dialog',
  standalone: true,
  imports: [ReactiveFormsModule, LucideAngularModule, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/40"
      (click)="onBackdropClick($event)"
    >
      <div
        class="bg-white rounded-lg shadow-xl w-[480px] max-w-[calc(100vw-32px)] flex flex-col"
        role="dialog"
        aria-labelledby="invite-title"
      >
        <header
          class="flex items-center justify-between px-6 py-4 border-b border-slate-200"
        >
          <h2 id="invite-title" class="text-[16px] font-semibold text-navy-950">
            Invite User
          </h2>
          <button
            type="button"
            (click)="onClose()"
            class="text-slate-400 hover:text-slate-600 transition-colors"
            aria-label="Close"
          >
            <lucide-angular [img]="closeIcon" class="w-5 h-5"></lucide-angular>
          </button>
        </header>

        @if (invitedLink(); as link) {
          <div class="px-6 py-5 flex flex-col gap-4">
            <p class="text-[13px] text-slate-700">
              Invitation created for
              <strong>{{ invitedName() }}</strong>. Copy and share this link with them
              directly. It expires in 24 hours.
            </p>

            <div class="flex items-stretch gap-2">
              <input
                #linkInput
                type="text"
                readonly
                [value]="link"
                (focus)="linkInput.select()"
                class="flex-1 h-10 px-3 rounded-md border border-slate-300 bg-slate-50 text-[12px] font-mono text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
              />
              <button
                type="button"
                (click)="copyLink(link)"
                class="inline-flex items-center gap-1.5 h-10 px-3 rounded-md border border-slate-300 bg-white text-[12px] font-medium text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <lucide-angular
                  [img]="copied() ? checkIcon : copyIcon"
                  class="w-4 h-4"
                ></lucide-angular>
                {{ copied() ? 'Copied' : 'Copy' }}
              </button>
            </div>

            <footer class="flex items-center justify-end gap-3 pt-2">
              <app-button variant="primary" type="button" (click)="onClose()">
                Done
              </app-button>
            </footer>
          </div>
        } @else {
          <form
            [formGroup]="form"
            (ngSubmit)="onSubmit()"
            class="px-6 py-5 flex flex-col gap-4"
          >
            <div class="grid grid-cols-2 gap-3">
              <div class="flex flex-col gap-1.5">
                <label
                  class="text-[12px] font-medium text-slate-700"
                  for="invite-first"
                >
                  First Name
                </label>
                <input
                  id="invite-first"
                  type="text"
                  formControlName="firstName"
                  class="h-10 px-3 rounded-md border border-slate-300 text-[13px] focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                  placeholder="Mary"
                  autocomplete="given-name"
                />
              </div>
              <div class="flex flex-col gap-1.5">
                <label
                  class="text-[12px] font-medium text-slate-700"
                  for="invite-last"
                >
                  Last Name
                </label>
                <input
                  id="invite-last"
                  type="text"
                  formControlName="lastName"
                  class="h-10 px-3 rounded-md border border-slate-300 text-[13px] focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                  placeholder="Banda"
                  autocomplete="family-name"
                />
              </div>
            </div>

            <div class="flex flex-col gap-1.5">
              <label
                class="text-[12px] font-medium text-slate-700"
                for="invite-email"
              >
                Email
              </label>
              <input
                id="invite-email"
                type="email"
                formControlName="email"
                class="h-10 px-3 rounded-md border border-slate-300 text-[13px] focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                placeholder="user@example.com"
                autocomplete="off"
              />
            </div>

            <div class="flex flex-col gap-1.5">
              <label
                class="text-[12px] font-medium text-slate-700"
                for="invite-role"
              >
                Role
              </label>
              <select
                id="invite-role"
                formControlName="role"
                class="h-10 px-3 rounded-md border border-slate-300 text-[13px] bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
              >
                @for (r of roles; track r.value) {
                  <option [value]="r.value">{{ r.label }}</option>
                }
              </select>
            </div>

            <p class="text-[12px] text-slate-500">
              The user will receive an email with a link to set their own
              password.
            </p>

            @if (error()) {
              <p class="text-[13px] text-red-600">{{ error() }}</p>
            }

            <footer class="flex items-center justify-end gap-3 pt-2">
              <app-button variant="secondary" type="button" (click)="onClose()">
                Cancel
              </app-button>
              <app-button
                variant="primary"
                type="submit"
                [disabled]="form.invalid || busy()"
              >
                {{ busy() ? 'Sending…' : 'Send Invite' }}
              </app-button>
            </footer>
          </form>
        }
      </div>
    </div>
  `,
})
export class InviteUserDialogComponent {
  private readonly fb = inject(FormBuilder);
  private readonly users = inject(UsersAdminService);
  private readonly toast = inject(ToastService);

  @Output() readonly close = new EventEmitter<void>();
  @Output() readonly invited = new EventEmitter<void>();

  readonly busy = signal(false);
  readonly error = signal<string | null>(null);
  readonly invitedLink = signal<string | null>(null);
  readonly invitedName = signal<string>('');
  readonly copied = signal(false);
  readonly roles = ROLES;
  protected readonly closeIcon = X;
  protected readonly copyIcon = Copy;
  protected readonly checkIcon = Check;

  readonly form = this.fb.nonNullable.group({
    firstName: ['', [Validators.required, Validators.minLength(1)]],
    lastName: ['', [Validators.required, Validators.minLength(1)]],
    email: ['', [Validators.required, Validators.email]],
    role: ['STAFF' as StaffRole, [Validators.required]],
  });

  async onSubmit(): Promise<void> {
    if (this.form.invalid) return;
    this.busy.set(true);
    this.error.set(null);
    try {
      const payload = this.form.getRawValue() as InviteUserPayload;
      const result = await this.users.invite(payload);
      this.toast.success(`Invitation created for ${payload.email}.`);
      this.invitedName.set(`${payload.firstName} ${payload.lastName}`.trim());
      this.invitedLink.set(result.inviteUrl);
      this.invited.emit();
    } catch (err: unknown) {
      const message = extractError(err) ?? 'Failed to invite user. Please try again.';
      this.error.set(message);
      this.toast.error(message);
    } finally {
      this.busy.set(false);
    }
  }

  onClose(): void {
    if (this.busy()) return;
    this.close.emit();
  }

  async copyLink(link: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(link);
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2000);
    } catch {
      this.toast.error('Could not copy to clipboard. Select the link and copy manually.');
    }
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) this.onClose();
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.onClose();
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
