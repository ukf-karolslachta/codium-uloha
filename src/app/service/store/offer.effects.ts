import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap } from 'rxjs';
import { OfferApiService } from '../offer-api.service';
import { OfferActions } from './offer.actions';

@Injectable()
export class OfferEffects {
  private readonly actions$ = inject(Actions);
  private readonly offerApi = inject(OfferApiService);

  loadOffers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OfferActions.loadOffers),
      switchMap(() =>
        this.offerApi.getOffer().pipe(
          map((response) => OfferActions.loadOffersSuccess({ response })),
          catchError((error: unknown) =>
            of(OfferActions.loadOffersFailure({ error: getErrorMessage(error) })),
          ),
        ),
      ),
    ),
  );
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === 'object' && error !== null && 'message' in error) {
    return String(error.message);
  }

  return 'Nepodarilo sa nacitat ponuku.';
}
