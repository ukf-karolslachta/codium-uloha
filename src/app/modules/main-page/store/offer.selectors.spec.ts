import { OfferResponseDto } from '../../../dto/offer.dto';
import { selectOfferMatches, selectSportGroups } from './offer.selectors';

describe('offerSelectors', () => {
  it('normalizes missing nullable API values without throwing', () => {
    const response: OfferResponseDto = {
      EventChanceTypes: [{}],
      Labels: null,
      Odds: {
        invalid: {
          EventChanceTypeID: null,
          OddsRate: null,
          TipType: '1',
        },
      },
    };

    const matches = selectOfferMatches.projector(response);

    expect(matches).toHaveLength(1);
    expect(matches[0]).toMatchObject({
      eventChanceTypeId: 0,
      formattedDate: '-',
      league: 'Neznama liga',
      name: 'Neznamy zapas',
      region: 'Neznamy region',
      sport: 'Neznamy sport',
    });
    expect(matches[0].odds['1']).toBeNull();
  });

  it('returns no matches when the events collection is missing', () => {
    expect(selectOfferMatches.projector({})).toEqual([]);
  });

  it('moves matches with the highlighted rate to the top of their league', () => {
    const matches = selectOfferMatches.projector({
      EventChanceTypes: [
        createEvent(1, 'Lower odd match'),
        createEvent(2, 'Highlighted match'),
      ],
      Labels: {},
      Odds: {
        '1_1': createOdd(1, '1', 1.4),
        '2_1': createOdd(2, '1', 2.5),
      },
    });

    const sportGroups = selectSportGroups.projector(matches, 2.5);

    expect(sportGroups[0].leagues[0].matches.map((match) => match.name)).toEqual([
      'Highlighted match',
      'Lower odd match',
    ]);
  });
});

function createEvent(eventChanceTypeId: number, name: string) {
  return {
    EventChanceTypeID: eventChanceTypeId,
    EventDate: '2024-11-04T20:00:00.0000000',
    EventID: eventChanceTypeId,
    EventName: name,
    LeagueCupID: 653,
    RegionID: 251,
    SportID: 54,
  };
}

function createOdd(eventChanceTypeId: number, tipType: string, rate: number) {
  return {
    EventChanceTypeID: eventChanceTypeId,
    OddsID: eventChanceTypeId,
    OddsRate: rate,
    Status: 'active',
    TipType: tipType,
  };
}
