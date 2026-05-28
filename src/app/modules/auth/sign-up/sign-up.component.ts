import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '@core/auth/auth.service';
import { AuthLayoutComponent } from '../auth-layout.component';

@Component({
  selector: 'app-sign-up',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, AuthLayoutComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './sign-up.component.html',
})
export class SignUpComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group(
    {
      firstName: ['', [Validators.required, Validators.minLength(1)]],
      lastName: ['', [Validators.required, Validators.minLength(1)]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.minLength(1)]],
      password: ['', [Validators.required, Validators.minLength(10)]],
      confirmPassword: ['', [Validators.required]],
      agree: [false, [Validators.requiredTrue]],
    },
    {
      validators: [
        (group) => {
          const pw = group.get('password')?.value;
          const cp = group.get('confirmPassword')?.value;
          return pw && cp && pw !== cp ? { mismatch: true } : null;
        },
      ],
    },
  );

  async submit() {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.error.set(null);
    try {
      const { firstName, lastName, phone, email, password } =
        this.form.getRawValue();
      await this.auth.signUp({ firstName, lastName, phone, email, password });
      await this.router.navigate(['/verify-email'], { queryParams: { email } });
    } catch (err: unknown) {
      this.error.set(this.signUpError(err));
    } finally {
      this.loading.set(false);
    }
  }

  /** Surface the API's message (e.g. duplicate email / ID number) when present. */
  private signUpError(err: unknown): string {
    const body = (err as { error?: { message?: string | string[] } })?.error;
    const message = body?.message;
    if (message) {
      return Array.isArray(message) ? message[0] : message;
    }
    return 'Sign up failed. Please try again.';
  }
}
