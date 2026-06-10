import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { OfferResponseDto } from '../../../dto/offer.dto';
import { SelectedOdd } from '../interfaces/offer-view.interface';

export const OfferActions = createActionGroup({
  source: 'Offer',
  events: {
    'Load Offers': emptyProps(),
    'Load Offers Success': props<{ response: OfferResponseDto }>(),
    'Load Offers Failure': props<{ error: string }>(),
    'Toggle League': props<{ leagueKey: string }>(),
    'Cycle Highlighted Odd': emptyProps(),
    'Toggle Odd Selection': props<{ selection: SelectedOdd }>(),
    'Remove Odd Selection': props<{ eventChanceTypeId: number }>(),
    'Clear Ticket': emptyProps(),
  },
});
