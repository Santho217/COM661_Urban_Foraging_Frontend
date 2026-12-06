import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { App } from './app';

describe('Urban Foraging Explorer', () => {
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('creates the application', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('shows login before authentication', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const page = fixture.nativeElement as HTMLElement;

    expect(page.querySelector('#account')).toBeTruthy();
    expect(page.querySelector('#spot-manager')).toBeNull();
  });

  it('switches to registration', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;

    app.switchAuthMode('register');

    expect(app.authMode()).toBe('register');
  });

  it('rejects empty login credentials', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;

    app.submitAuth(new Event('submit'));

    expect(app.authError()).toContain('Please enter');
  });

  it('verifies JWT before allowing access', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;

    app.updateAuthUsername('cw2_test_user');
    app.updateAuthPassword('Testing123!');

    app.submitAuth(new Event('submit'));

    const login = http.expectOne('/auth/login');

    expect(login.request.method).toBe('POST');

    login.flush({
      message: 'Login successful',
      username: 'cw2_test_user',
      access_token: 'test.jwt.token',
      token_type: 'Bearer'
    });

    expect(app.isAuthenticated()).toBe(false);

    const verify = http.expectOne('/auth/me');

    expect(
      verify.request.headers.get('Authorization')
    ).toBe('Bearer test.jwt.token');

    verify.flush({
      username: 'cw2_test_user'
    });

    const spots = http.expectOne('/spots');

    spots.flush({
      count: 0,
      data_status: 'synthetic_demo',
      spots: []
    });

    expect(app.isAuthenticated()).toBe(true);
  });
});