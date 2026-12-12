import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

/**
 * Providers shared by the specs: an HttpClient backed by HttpTestingController
 * (no request leaves the test) and an empty router (RouterLink, ActivatedRoute).
 */
export const testProviders = [
  provideHttpClient(),
  provideHttpClientTesting(),
  provideRouter([]),
];
