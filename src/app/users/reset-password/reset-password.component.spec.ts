import { testProviders } from '../../../testing/test-providers';
import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import Swal from 'sweetalert2';

import { environment } from '../../../environments/environment';
import { AuthService } from '../../shared/auth/auth.service';
import { ResetPasswordComponent } from './reset-password.component';

describe('ResetPasswordComponent', () => {
  let http: HttpTestingController;
  let logout: jasmine.Spy;

  const url = environment.apiURL + 'users/reset-password';

  function create(params: Record<string, string>) {
    TestBed.configureTestingModule({
      imports: [ResetPasswordComponent],
      providers: [
        ...testProviders,
        { provide: ActivatedRoute, useValue: { snapshot: { queryParamMap: convertToParamMap(params) } } },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    logout = spyOn(TestBed.inject(AuthService), 'logout');
    spyOn(Swal, 'fire');

    const fixture = TestBed.createComponent(ResetPasswordComponent);
    fixture.detectChanges();
    return fixture;
  }

  afterEach(() => http.verify());

  it('shows no form without a token', () => {
    const fixture = create({});

    expect(fixture.nativeElement.querySelector('form')).toBeNull();
  });

  it('does not submit passwords that do not match', () => {
    const component = create({ token: 'abc' }).componentInstance;
    component.form.setValue({ password: 'secret1', confirmPassword: 'secret2' });
    component.resetPassword();

    expect(http.match(url).length).toBe(0);
  });

  it('sends the token with the new password and goes to Login', () => {
    const component = create({ token: 'abc' }).componentInstance;
    component.form.setValue({ password: 'secret1', confirmPassword: 'secret1' });
    component.resetPassword();

    const request = http.expectOne(url);
    expect(request.request.body).toEqual({ token: 'abc', password: 'secret1' });
    request.flush({ body: null, message: 'Success', success: true });

    expect(logout).toHaveBeenCalled();
  });

  it('shows the message of the API if the link expired', () => {
    const component = create({ token: 'abc' }).componentInstance;
    component.form.setValue({ password: 'secret1', confirmPassword: 'secret1' });
    component.resetPassword();
    http.expectOne(url).flush({ message: 'link expired' }, { status: 400, statusText: 'Bad Request' });

    expect(component.errors).toBe('link expired');
    expect(logout).not.toHaveBeenCalled();
  });
});
