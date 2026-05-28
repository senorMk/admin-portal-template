import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { environment } from '@env/environment';
import { FlagsService } from './flags.service';
import { FeatureFlagDirective } from './feature-flag.directive';

@Component({
  standalone: true,
  imports: [FeatureFlagDirective],
  template: `
    <span *lcwFeatureFlag="key" data-testid="gated">visible</span>
  `,
})
class HostComponent {
  key = 'feature.x';
}

describe('FeatureFlagDirective', () => {
  let http: HttpTestingController;
  let flags: FlagsService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HostComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    flags = TestBed.inject(FlagsService);
  });

  afterEach(() => http.verify());

  it('renders the template only when the flag is enabled', async () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    expect(
      fixture.nativeElement.querySelector('[data-testid="gated"]'),
    ).toBeNull();

    const promise = flags.bootstrap();
    http.expectOne(`${environment.apiUrl}/flags`).flush([
      { key: 'feature.x', description: '', enabled: true },
    ]);
    await promise;
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('[data-testid="gated"]'),
    ).not.toBeNull();
  });

  it('hides the template when the flag turns off', async () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();

    let promise = flags.bootstrap();
    http.expectOne(`${environment.apiUrl}/flags`).flush([
      { key: 'feature.x', description: '', enabled: true },
    ]);
    await promise;
    fixture.detectChanges();
    expect(
      fixture.nativeElement.querySelector('[data-testid="gated"]'),
    ).not.toBeNull();

    promise = flags.bootstrap();
    http.expectOne(`${environment.apiUrl}/flags`).flush([
      { key: 'feature.x', description: '', enabled: false },
    ]);
    await promise;
    fixture.detectChanges();
    expect(
      fixture.nativeElement.querySelector('[data-testid="gated"]'),
    ).toBeNull();
  });
});
