import { createReducer, on } from '@ngrx/store';
import { OfferOddDto, OfferResponseDto } from '../../dto/offer.dto';
import {
  DISPLAYED_TIP_TYPES,
  DisplayedTipType,
  SelectedOdd,
} from '../../interfaces/offer.interface';
import { OfferActions } from './offer.actions';

export const offerFeatureKey = 'offer';

export interface OfferState {
  response: OfferResponseDto | null;
  loading: boolean;
  error: string | null;
  hiddenLeagueKeys: readonly string[];
  highlightedRate: number | null;
  selectedOdds: readonly SelectedOdd[];
}

export const initialOfferState: OfferState = {
  response: null,
  loading: false,
  error: null,
  hiddenLeagueKeys: [],
  highlightedRate: null,
  selectedOdds: [],
};

export const offerReducer = createReducer(
  initialOfferState,
  on(OfferActions.loadOffers, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(OfferActions.loadOffersSuccess, (state, { response }) => ({
    ...state,
    response,
    loading: false,
    error: null,
    highlightedRate: null,
    hiddenLeagueKeys: [],
  })),
  on(OfferActions.loadOffersFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),
  on(OfferActions.toggleLeague, (state, { leagueKey }) => ({
    ...state,
    hiddenLeagueKeys: state.hiddenLeagueKeys.includes(leagueKey)
      ? state.hiddenLeagueKeys.filter((key) => key !== leagueKey)
      : [...state.hiddenLeagueKeys, leagueKey],
  })),
  on(OfferActions.cycleHighlightedOdd, (state) => {
    const rates = getHighlightRates(state.response);

    if (!rates.length) {
      return { ...state, highlightedRate: null };
    }

    const currentIndex = state.highlightedRate === null ? -1 : rates.indexOf(state.highlightedRate);
    const nextRate = rates[(currentIndex + 1) % rates.length];

    return {
      ...state,
      highlightedRate: nextRate,
      hiddenLeagueKeys: [],
    };
  }),
  on(OfferActions.toggleOddSelection, (state, { selection }) => {
    const currentSelection = state.selectedOdds.find(
      (odd) => odd.eventChanceTypeId === selection.eventChanceTypeId,
    );

    if (currentSelection?.oddsId === selection.oddsId) {
      return {
        ...state,
        selectedOdds: state.selectedOdds.filter(
          (odd) => odd.eventChanceTypeId !== selection.eventChanceTypeId,
        ),
      };
    }

    return {
      ...state,
      selectedOdds: [
        ...state.selectedOdds.filter(
          (odd) => odd.eventChanceTypeId !== selection.eventChanceTypeId,
        ),
        selection,
      ],
    };
  }),
  on(OfferActions.removeOddSelection, (state, { eventChanceTypeId }) => ({
    ...state,
    selectedOdds: state.selectedOdds.filter((odd) => odd.eventChanceTypeId !== eventChanceTypeId),
  })),
  on(OfferActions.clearTicket, (state) => ({
    ...state,
    selectedOdds: [],
  })),
);

export function getHighlightRates(response: OfferResponseDto | null): number[] {
  if (!response) {
    return [];
  }

  const displayedTips = new Set<string>(DISPLAYED_TIP_TYPES);
  const rates = Object.values(response.Odds ?? {})
    .filter(
      (odd): odd is OfferOddDto & { OddsRate: number; TipType: DisplayedTipType } =>
        typeof odd.OddsRate === 'number' &&
        typeof odd.TipType === 'string' &&
        displayedTips.has(odd.TipType),
    )
    .map((odd) => odd.OddsRate);

  return [...new Set(rates)].sort((left, right) => right - left);
}
