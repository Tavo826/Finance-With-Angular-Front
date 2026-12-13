import { testProviders } from '../../testing/test-providers';
import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';

import { HttpFixedExpenseProviderService } from './http-fixed-expense-provider.service';

describe('HttpFixedExpenseProviderService', () => {
  let service: HttpFixedExpenseProviderService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: testProviders });
    service = TestBed.inject(HttpFixedExpenseProviderService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should request the list', () => {
    service.getAllFixedExpenses().subscribe();
    const req = httpMock.expectOne(r => r.url.endsWith('fixed-expenses/'));
    expect(req.request.method).toBe('GET');
    req.flush({ body: [], message: 'Success', success: true });
  });

  it('should mark an expense as paid with PUT /:id/paid', () => {
    service.setPaid('abc', { paid: true }).subscribe();
    const req = httpMock.expectOne(r => r.url.endsWith('fixed-expenses/abc/paid'));
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ paid: true });
    req.flush({ body: {}, message: 'Success', success: true });
  });

  it('should reset the checklist with POST reset', () => {
    service.resetPaid().subscribe();
    const req = httpMock.expectOne(r => r.url.endsWith('fixed-expenses/reset'));
    expect(req.request.method).toBe('POST');
    req.flush({ body: null, message: 'Success', success: true });
  });
});
