import { testProviders } from '../../testing/test-providers';
import { TestBed } from '@angular/core/testing';

import { HttpDebtProviderService } from './http-debt-provider.service';

describe('HttpDebtProviderService', () => {
  let service: HttpDebtProviderService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: testProviders });
    service = TestBed.inject(HttpDebtProviderService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
