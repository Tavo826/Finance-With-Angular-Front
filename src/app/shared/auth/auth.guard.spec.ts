import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';

import { AuthGuard, NoAuthGuard } from './auth.guard';
import { AuthService } from './auth.service';

describe('AuthGuard / NoAuthGuard', () => {
  let authService: jasmine.SpyObj<AuthService>;
  let router: jasmine.SpyObj<Router>;

  const route = {} as ActivatedRouteSnapshot;
  const state = { url: '/Home' } as RouterStateSnapshot;

  beforeEach(() => {
    authService = jasmine.createSpyObj<AuthService>('AuthService', ['isLoggedIn']);
    router = jasmine.createSpyObj<Router>('Router', ['navigate']);

    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: authService },
        { provide: Router, useValue: router },
      ],
    });
  });

  describe('AuthGuard', () => {
    it('lets a logged in user through', () => {
      authService.isLoggedIn.and.returnValue(true);

      expect(TestBed.inject(AuthGuard).canActivate(route, state)).toBeTrue();
      expect(router.navigate).not.toHaveBeenCalled();
    });

    it('sends an anonymous user to Login', () => {
      authService.isLoggedIn.and.returnValue(false);

      expect(TestBed.inject(AuthGuard).canActivate(route, state)).toBeFalse();
      expect(router.navigate).toHaveBeenCalledWith(['/Login']);
    });
  });

  describe('NoAuthGuard', () => {
    it('lets an anonymous user through', () => {
      authService.isLoggedIn.and.returnValue(false);

      expect(TestBed.inject(NoAuthGuard).canActivate()).toBeTrue();
      expect(router.navigate).not.toHaveBeenCalled();
    });

    it('sends a logged in user to Home', () => {
      authService.isLoggedIn.and.returnValue(true);

      expect(TestBed.inject(NoAuthGuard).canActivate()).toBeFalse();
      expect(router.navigate).toHaveBeenCalledWith(['/Home']);
    });
  });
});
