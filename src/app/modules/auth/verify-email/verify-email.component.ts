import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '@core/auth/auth.service';
import { AuthLayoutComponent } from '../auth-layout.component';

type Status = 'pending' | 'verifying' | 'verified' | 'failed';

@Component({
  selector: 'app-verify-email',
  standalone: true,
  imports: [RouterLink, AuthLayoutComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './verify-email.component.html',
})
export class VerifyEmailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly auth = inject(AuthService);

  readonly status = signal<Status>('pending');
  readonly email = signal<string>(this.route.snapshot.queryParamMap.get('email') ?? '');
  readonly resending = signal(false);
  readonly resentMessage = signal<string | null>(null);

  ngOnInit() {
    const token = this.route.snapshot.queryParamMap.get('token');
    if (token) this.verify(token);
  }

  private async verify(token: string) {
    this.status.set('verifying');
    try {
      await this.auth.verifyEmail(token);
      this.status.set('verified');
    } catch {
      this.status.set('failed');
    }
  }

  async resend() {
    if (!this.email()) return;
    this.resending.set(true);
    this.resentMessage.set(null);
    try {
      await this.auth.resendVerification(this.email());
    } catch {
      // Endpoint is enumeration-safe and idempotent; show the same message
      // regardless so we never reveal whether the address has an account.
    } finally {
      this.resentMessage.set('Email sent. Please check your inbox.');
      this.resending.set(false);
    }
  }

  heading() {
    switch (this.status()) {
      case 'verified':
        return "You're all set";
      case 'failed':
        return 'Link expired or invalid';
      case 'verifying':
        return 'Verifying your email…';
      default:
        return 'Verify your email';
    }
  }

  subheading() {
    switch (this.status()) {
      case 'verified':
        return 'Your email is verified. You can now sign in to your account.';
      case 'failed':
        return 'Try requesting a new verification link from the sign-in screen.';
      case 'verifying':
        return 'Hold tight — this only takes a moment.';
      default:
        return this.email()
          ? `We sent a link to ${this.email()}. Click it to activate your account.`
          : "We sent you a link. Click it to activate your account.";
    }
  }

  icon() {
    switch (this.status()) {
      case 'verified':
        return '✓';
      case 'failed':
        return '!';
      case 'verifying':
        return '…';
      default:
        return '✉';
    }
  }

  iconClass() {
    switch (this.status()) {
      case 'verified':
        return 'bg-emerald-100 text-emerald-600';
      case 'failed':
        return 'bg-brand-100 text-brand-600';
      default:
        return 'bg-brand-100 text-brand-600';
    }
  }
}
