import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '@core/auth/auth.service';

const COMPANY_NAME = 'Your Company';
const PRODUCT_NAME = 'Admin Portal';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './landing.component.html',
})
export class LandingComponent {
  private readonly auth = inject(AuthService);

  readonly isAuthenticated = computed(() => this.auth.isAuthenticated());
  readonly dashboardLink = '/app/dashboard';

  readonly year = new Date().getFullYear();
  readonly company = COMPANY_NAME;
  readonly product = PRODUCT_NAME;
}
