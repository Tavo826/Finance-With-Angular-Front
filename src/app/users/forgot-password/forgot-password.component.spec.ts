import { testProviders } from '../../../testing/test-providers';
import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { environment } from '../../../environments/environment';
import { ForgotPasswordComponent } from './forgot-password.component';

describe('ForgotPasswordComponent', () => {
  let component: ForgotPasswordComponent;
  let fixture: ComponentFixture<ForgotPasswordComponent>;
  let http: HttpTestingController;

  const url = environment.apiURL + 'users/forgot-password';

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ForgotPasswordComponent],
      providers: testProviders,
    })
    .compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ForgotPasswordComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('does not send an invalid email', () => {
    component.form.setValue({ email: 'nope' });
    component.sendLink();

    expect(http.match(url).length).toBe(0);
    expect(component.isSent).toBeFalse();
  });

  it('sends the email and shows the confirmation', () => {
    component.form.setValue({ email: 'ana@example.com' });
    component.sendLink();

    const request = http.expectOne(url);
    expect(request.request.body).toEqual({ email: 'ana@example.com' });
    request.flush({ body: null, message: 'Success', success: true });
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('If that email has an account');
  });

  it('shows an error if the email could not be sent', () => {
    component.form.setValue({ email: 'ana@example.com' });
    component.sendLink();
    http.expectOne(url).flush({ message: 'internal error' }, { status: 500, statusText: 'Internal Server Error' });

    expect(component.isSent).toBeFalse();
    expect(component.errors).not.toBe('');
  });
});
