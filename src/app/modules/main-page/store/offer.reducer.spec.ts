import { OfferResponseDto } from '../../../dto/offer.dto';
import { OfferActions } from './offer.actions';
import { getHighlightRates, initialOfferState, offerReducer } from './offer.reducer';

describe('offerReducer', () => {
  it('cycles highlighted odds from highest to lowest and back again', () => {
    const response = createOfferResponse();
    let state = offerReducer(initialOfferState, OfferActions.loadOffersSuccess({ response }));

    state = offerReducer(state, OfferActions.cycleHighlightedOdd());
    expect(state.highlightedRate).toBe(2.53);

    state = offerReducer(state, OfferActions.cycleHighlightedOdd());
    expect(state.highlightedRate).toBe(2.3);

    state = offerReducer(state, OfferActions.cycleHighlightedOdd());
    expect(state.highlightedRate).toBe(1.54);

    state = offerReducer(state, OfferActions.cycleHighlightedOdd());
    expect(state.highlightedRate).toBe(1.01);

    state = offerReducer(state, OfferActions.cycleHighlightedOdd());
    expect(state.highlightedRate).toBe(2.53);
  });

  it('returns unique descending rates for visible odd columns', () => {
    expect(getHighlightRates(createOfferResponse())).toEqual([2.53, 2.3, 1.54, 1.01]);
  });

  it('keeps only one selected odd per match and toggles the same selection off', () => {
    const firstSelection = createSelection(1, 11, '1', 2.53);
    const secondSelection = createSelection(1, 12, 'X', 2.3);

    let state = offerReducer(initialOfferState, OfferActions.toggleOddSelection({ selection: firstSelection }));
    expect(state.selectedOdds).toEqual([firstSelection]);

    state = offerReducer(state, OfferActions.toggleOddSelection({ selection: secondSelection }));
    expect(state.selectedOdds).toEqual([secondSelection]);

    state = offerReducer(state, OfferActions.toggleOddSelection({ selection: secondSelection }));
    expect(state.selectedOdds).toEqual([]);
  });

  it('removes one selected odd from the ticket', () => {
    const firstSelection = createSelection(1, 11, '1', 2.53);
    const secondSelection = createSelection(2, 21, '2', 1.54);

    const selectedState = [firstSelection, secondSelection].reduce(
      (state, selection) => offerReducer(state, OfferActions.toggleOddSelection({ selection })),
      initialOfferState,
    );
    const updatedState = offerReducer(
      selectedState,
      OfferActions.removeOddSelection({ eventChanceTypeId: firstSelection.eventChanceTypeId }),
    );

    expect(updatedState.selectedOdds).toEqual([secondSelection]);
  });

  it('clears the ticket selections', () => {
    const selection = createSelection(1, 11, '1', 2.53);

    const selectedState = offerReducer(initialOfferState, OfferActions.toggleOddSelection({ selection }));
    const clearedState = offerReducer(selectedState, OfferActions.clearTicket());

    expect(clearedState.selectedOdds).toEqual([]);
  });
});

function createOfferResponse(): OfferResponseDto {
  return {
    EventChanceTypes: [],
    BetradarTeams: {},
    Labels: {},
    LocalizedTips: {},
    Odds: {
      '1_1': createOdd('1', 2.53),
      '1_X': createOdd('X', 2.3),
      '1_2': createOdd('2', 1.54),
      '1_1X': createOdd('1X', 1.01),
      '1_X2': createOdd('X2', 2.53),
      '1_12': createOdd('12', 8.1),
    },
    RelatedEvents: {},
  };
}

function createSelection(eventChanceTypeId: number, oddsId: number, tipType: '1' | 'X' | '2' | '1X' | 'X2', rate: number) {
  return {
    eventChanceTypeId,
    eventName: 'Fulham vs. Brentford',
    oddsId,
    rate,
    tipType,
  };
}

function createOdd(tipType: string, rate: number) {
  return {
    CompetitorID: -1,
    EventChanceTypeID: 1,
    OddsID: 1,
    OddsRate: rate,
    PlayerID: -1,
    Status: 'active',
    TipID: tipType,
    TipOrder: '1',
    TipType: tipType,
  };
}
