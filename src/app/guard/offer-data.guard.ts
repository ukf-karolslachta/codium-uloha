import { inject } from '@angular/core';
import { CanActivateFn } from '@angular/router';
import { OfferFacadeService } from '../service/offer-facade.service';

export const offerDataGuard: CanActivateFn = () => {
  inject(OfferFacadeService).loadOffersIfNeeded();
  return true;
};
