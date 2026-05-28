import { TestBed } from '@angular/core/testing';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { AuthService } from './auth.service';
import { FlagsService } from '../flags/flags.service';
import { environment } from '@env/environment';

describe('AuthService', () => {
  let service: AuthService;
  let http: HttpTestingController;
  let flagsBootstrap: jasmine.Spy;

  beforeEach(() => {
    localStorage.clear();
    flagsBootstrap = jasmine.createSpy('bootstrap').and.resolveTo(undefined);
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        AuthService,
        // Stub FlagsService so login()'s post-auth bootstrap doesn't issue
        // a real HTTP call we'd have to expect from this unit test.
        { provide: FlagsService, useValue: { bootstrap: flagsBootstrap, clear: () => undefined } },
      ],
    });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('starts unauthenticated', () => {
    expect(service.isAuthenticated()).toBe(false);
    expect(service.user()).toBeNull();
  });

  it('stores token and decodes user from JWT on successful login', async () => {
    const payload = { sub: 'u1', email: 'a@b.test', userType: 'CLIENT' };
    const fakeJwt = `header.${btoa(JSON.stringify(payload))}.sig`;
    const promise = service.login('a@b.test', 'password12');
    const loginReq = http.expectOne(`${environment.apiUrl}/auth/login`);
    expect(loginReq.request.method).toBe('POST');
    loginReq.flush({ accessToken: fakeJwt });
    await promise;
    expect(service.accessToken).toBe(fakeJwt);
    expect(service.user()?.email).toBe('a@b.test');
    expect(service.user()?.userType).toBe('CLIENT');
    expect(service.isAuthenticated()).toBe(true);
    expect(flagsBootstrap).toHaveBeenCalled();
  });

  it('clears state on logout', () => {
    localStorage.setItem('app.access_token', 'tok');
    service.logout();
    expect(service.accessToken).toBeNull();
    expect(service.user()).toBeNull();
  });
});
