import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '@core/auth/auth.service';
import { AuthLayoutComponent } from '../auth-layout.component';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, AuthLayoutComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './reset-password.component.html',
})
export class ResetPasswordComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly loading = signal(false);
  readonly done = signal(false);
  readonly error = signal<string | null>(null);
  readonly token = signal<string>(this.route.snapshot.queryParamMap.get('token') ?? '');

  readonly form = this.fb.nonNullable.group(
    {
      newPassword: ['', [Validators.required, Validators.minLength(10)]],
      confirmPassword: ['', [Validators.required]],
    },
    {
      validators: [
        (group) => {
          const pw = group.get('newPassword')?.value;
          const cp = group.get('confirmPassword')?.value;
          return pw && cp && pw !== cp ? { mismatch: true } : null;
        },
      ],
    },
  );

  readonly strengthLabel = computed(() => {
    const v = this.form.controls.newPassword.value ?? '';
    const score =
      (v.length >= 10 ? 1 : 0) +
      (/[A-Z]/.test(v) ? 1 : 0) +
      (/[0-9]/.test(v) ? 1 : 0) +
      (/[^A-Za-z0-9]/.test(v) ? 1 : 0);
    return score >= 4 ? 'Strong' : score >= 3 ? 'Good' : score >= 2 ? 'Fair' : 'Weak';
  });

  readonly strengthColor = computed(() => {
    const label = this.strengthLabel();
    if (label === 'Strong') return 'text-emerald-600';
    if (label === 'Good') return 'text-emerald-500';
    if (label === 'Fair') return 'text-amber-500';
    return 'text-brand-600';
  });

  async submit() {
    if (this.form.invalid || !this.token()) return;
    this.loading.set(true);
    this.error.set(null);
    try {
      await this.auth.confirmPasswordReset(
        this.token(),
        this.form.controls.newPassword.value,
      );
      this.done.set(true);
    } catch {
      this.error.set('This reset link has expired or already been used.');
    } finally {
      this.loading.set(false);
    }
  }
}
