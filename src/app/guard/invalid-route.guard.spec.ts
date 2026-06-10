import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, UrlTree } from '@angular/router';
import { invalidRouteGuard } from './invalid-route.guard';

describe('invalidRouteGuard', () => {
  it('redirects invalid routes to the offer page', () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([])],
    });

    const router = TestBed.inject(Router);
    const result = TestBed.runInInjectionContext(() => invalidRouteGuard({} as never, {} as never));

    expect(router.serializeUrl(result as UrlTree)).toBe('/offer');
  });
});
