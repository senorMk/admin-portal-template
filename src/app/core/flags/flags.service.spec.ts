import { TestBed } from '@angular/core/testing';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { environment } from '@env/environment';
import { FlagsService } from './flags.service';

describe('FlagsService', () => {
  let service: FlagsService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), FlagsService],
    });
    service = TestBed.inject(FlagsService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('starts not-ready and returns false for any key', () => {
    expect(service.isReady()).toBe(false);
    expect(service.isEnabled('any.flag')()).toBe(false);
    expect(service.isEnabledNow('any.flag')).toBe(false);
  });

  it('hydrates state on bootstrap and exposes enabled flags', async () => {
    const promise = service.bootstrap();
    const req = http.expectOne(`${environment.apiUrl}/flags`);
    expect(req.request.method).toBe('GET');
    req.flush([
      { key: 'a.on', description: '', enabled: true },
      { key: 'b.off', description: '', enabled: false },
    ]);
    await promise;

    expect(service.isReady()).toBe(true);
    expect(service.isEnabled('a.on')()).toBe(true);
    expect(service.isEnabled('b.off')()).toBe(false);
    expect(service.isEnabledNow('a.on')).toBe(true);
  });

  it('clears state on logout', async () => {
    const promise = service.bootstrap();
    http.expectOne(`${environment.apiUrl}/flags`).flush([
      { key: 'a.on', description: '', enabled: true },
    ]);
    await promise;
    service.clear();
    expect(service.isReady()).toBe(false);
    expect(service.isEnabled('a.on')()).toBe(false);
  });

  it('falls back to disabled-by-default when bootstrap fails', async () => {
    const promise = service.bootstrap();
    http.expectOne(`${environment.apiUrl}/flags`).error(
      new ProgressEvent('error'),
      { status: 500, statusText: 'Server Error' },
    );
    await promise;
    expect(service.isReady()).toBe(false);
    expect(service.isEnabled('whatever')()).toBe(false);
  });
});
