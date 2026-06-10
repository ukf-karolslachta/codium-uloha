import { TestBed } from '@angular/core/testing';
import { OfferFacadeService } from '../service/offer-facade.service';
import { offerDataGuard } from './offer-data.guard';

describe('offerDataGuard', () => {
  it('starts loading the offer through the facade', () => {
    const facade = {
      loadOffersIfNeeded: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [{ provide: OfferFacadeService, useValue: facade }],
    });

    const result = TestBed.runInInjectionContext(() => offerDataGuard({} as never, {} as never));

    expect(result).toBe(true);
    expect(facade.loadOffersIfNeeded).toHaveBeenCalledOnce();
  });
});
