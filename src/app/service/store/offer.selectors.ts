import { createFeatureSelector, createSelector } from '@ngrx/store';
import { OfferResponseDto } from '../../dto/offer.dto';
import {
  DISPLAYED_TIP_TYPES,
  DisplayedTipType,
  HighlightableGroup,
  LeagueGroup,
  MatchOdds,
  OddCell,
  OfferMatch,
  OfferViewModel,
  SelectedOdd,
  SportGroup,
} from '../../interfaces/offer.interface';
import { getHighlightRates, offerFeatureKey, OfferState } from './offer.reducer';

export const selectOfferState = createFeatureSelector<OfferState>(offerFeatureKey);

export const selectOfferResponse = createSelector(selectOfferState, (state) => state.response);
export const selectOfferHasResponse = createSelector(
  selectOfferResponse,
  (response) => response !== null,
);
export const selectOfferLoading = createSelector(selectOfferState, (state) => state.loading);
export const selectOfferError = createSelector(selectOfferState, (state) => state.error);
export const selectHiddenLeagueKeys = createSelector(
  selectOfferState,
  (state) => state.hiddenLeagueKeys,
);
export const selectHighlightedRate = createSelector(
  selectOfferState,
  (state) => state.highlightedRate,
);
export const selectSelectedOdds = createSelector(selectOfferState, (state) => state.selectedOdds);

export const selectOfferMatches = createSelector(selectOfferResponse, (response) =>
  normalizeMatches(response),
);
export const selectHighlightRates = createSelector(selectOfferResponse, (response) =>
  getHighlightRates(response),
);
export const selectSelectedTotalRate = createSelector(selectSelectedOdds, (selectedOdds) =>
  selectedOdds.length ? selectedOdds.reduce((total, odd) => total * odd.rate, 1) : null,
);
export const selectSportGroups = createSelector(
  selectOfferMatches,
  selectHighlightedRate,
  (matches, highlightedRate) => groupMatches(matches, highlightedRate),
);

export const selectOfferViewModel = createSelector(
  selectSportGroups,
  selectHiddenLeagueKeys,
  selectHighlightedRate,
  selectHighlightRates,
  selectSelectedOdds,
  selectSelectedTotalRate,
  selectOfferLoading,
  selectOfferError,
  (
    sports,
    hiddenLeagueKeys,
    highlightedRate,
    highlightRates,
    selectedOdds,
    selectedTotalRate,
    loading,
    error,
  ): OfferViewModel => ({
    sports,
    hiddenLeagueKeys,
    highlightedRate,
    highlightRates,
    selectedOdds,
    selectedTotalRate,
    loading,
    error,
    matchCount: sports.reduce((total, sport) => total + sport.matchCount, 0),
    leagueCount: sports.reduce((total, sport) => total + sport.leagues.length, 0),
  }),
);

function normalizeMatches(response: OfferResponseDto | null): OfferMatch[] {
  if (!response) {
    return [];
  }

  const oddsByEvent = getOddsByEvent(response);
  const events = response.EventChanceTypes ?? [];

  return events
    .map((event, index) => {
      const eventId = event.EventID ?? index;
      const eventChanceTypeId = event.EventChanceTypeID ?? eventId;
      const sportId = event.SportID ?? -1;
      const regionId = event.RegionID ?? -1;
      const leagueId = event.LeagueCupID ?? -1;
      const date = parseOfferDate(event.EventDate);
      const leagueKey = `${sportId}:${regionId}:${leagueId}`;
      const oddsForEvent = oddsByEvent.get(eventChanceTypeId) ?? createEmptyOdds();

      return {
        id: eventId,
        eventChanceTypeId,
        name: event.EventName?.trim() || 'Neznamy zapas',
        eventDate: event.EventDate ?? '',
        timestamp: date?.getTime() ?? Number.MAX_SAFE_INTEGER,
        formattedDate: date ? formatOfferDate(date) : '-',
        sportId,
        sport: getLabel(response, 'SP', event.SportID, 'Neznamy sport'),
        regionId,
        region: getLabel(response, 'RE', event.RegionID, 'Neznamy region'),
        leagueId,
        league: getLabel(response, 'LC', event.LeagueCupID, 'Neznama liga'),
        leagueKey,
        odds: oddsForEvent,
      };
    })
    .sort((left, right) => left.timestamp - right.timestamp || left.name.localeCompare(right.name));
}

function getOddsByEvent(response: OfferResponseDto): Map<number, MatchOdds> {
  const displayedTips = new Set<string>(DISPLAYED_TIP_TYPES);
  const oddsByEvent = new Map<number, MatchOdds>();

  for (const [key, odd] of Object.entries(response.Odds ?? {})) {
    if (
      typeof odd.EventChanceTypeID !== 'number' ||
      typeof odd.OddsRate !== 'number' ||
      typeof odd.TipType !== 'string' ||
      !displayedTips.has(odd.TipType)
    ) {
      continue;
    }

    const tipType = odd.TipType as DisplayedTipType;
    const oddsForEvent = oddsByEvent.get(odd.EventChanceTypeID) ?? createEmptyOdds();
    oddsForEvent[tipType] = {
      key,
      oddsId: odd.OddsID ?? -1,
      rate: odd.OddsRate,
      status: odd.Status ?? 'unknown',
      tipType,
    };
    oddsByEvent.set(odd.EventChanceTypeID, oddsForEvent);
  }

  return oddsByEvent;
}

function createEmptyOdds(): MatchOdds {
  return DISPLAYED_TIP_TYPES.reduce(
    (odds, tipType) => ({
      ...odds,
      [tipType]: null,
    }),
    {} as MatchOdds,
  );
}

function groupMatches(matches: OfferMatch[], highlightedRate: number | null): SportGroup[] {
  const sports = new Map<number, SportGroup>();

  for (const match of matches) {
    const sport = sports.get(match.sportId) ?? {
      sportId: match.sportId,
      sport: match.sport,
      leagues: [],
      matchCount: 0,
      highlightedMatchCount: 0,
    };

    let league = sport.leagues.find((item) => item.key === match.leagueKey);
    if (!league) {
      league = {
        key: match.leagueKey,
        sportId: match.sportId,
        sport: match.sport,
        regionId: match.regionId,
        region: match.region,
        leagueId: match.leagueId,
        league: match.league,
        matches: [],
        matchCount: 0,
        highlightedMatchCount: 0,
      };
      sport.leagues.push(league);
    }

    league.matches.push(match);
    league.matchCount += 1;
    sport.matchCount += 1;
    if (highlightedRate !== null && getHighlightedTipRank(match, highlightedRate) !== -1) {
      league.highlightedMatchCount += 1;
      sport.highlightedMatchCount += 1;
    }
    sports.set(match.sportId, sport);
  }

  return [...sports.values()]
    .map((sport) => ({
      ...sport,
      leagues: [...sport.leagues]
        .map((league) => ({
          ...league,
          matches: [...league.matches].sort((left, right) =>
            compareMatches(left, right, highlightedRate),
          ),
        }))
        .sort(compareLeagues),
    }))
    .sort(compareSports);
}

function compareMatches(
  left: OfferMatch,
  right: OfferMatch,
  highlightedRate: number | null,
): number {
  if (highlightedRate !== null) {
    const leftRank = getHighlightedTipRank(left, highlightedRate);
    const rightRank = getHighlightedTipRank(right, highlightedRate);

    if (leftRank !== rightRank) {
      if (leftRank === -1) {
        return 1;
      }

      if (rightRank === -1) {
        return -1;
      }

      return leftRank - rightRank;
    }
  }

  return left.timestamp - right.timestamp || left.name.localeCompare(right.name);
}

function getHighlightedTipRank(match: OfferMatch, highlightedRate: number): number {
  return DISPLAYED_TIP_TYPES.findIndex((tipType) => match.odds[tipType]?.rate === highlightedRate);
}

function compareLeagues(left: LeagueGroup, right: LeagueGroup): number {
  return (
    compareHighlightedGroups(left, right) ||
    left.region.localeCompare(right.region) ||
    left.league.localeCompare(right.league) ||
    left.key.localeCompare(right.key)
  );
}

function compareSports(left: SportGroup, right: SportGroup): number {
  return (
    compareHighlightedGroups(left, right) ||
    left.sport.localeCompare(right.sport) ||
    left.sportId - right.sportId
  );
}

function compareHighlightedGroups(left: HighlightableGroup, right: HighlightableGroup): number {
  const leftHasHighlightedMatch = left.highlightedMatchCount > 0;
  const rightHasHighlightedMatch = right.highlightedMatchCount > 0;

  if (leftHasHighlightedMatch !== rightHasHighlightedMatch) {
    return leftHasHighlightedMatch ? -1 : 1;
  }

  return right.highlightedMatchCount - left.highlightedMatchCount;
}

function getLabel(
  response: OfferResponseDto,
  type: 'SP' | 'RE' | 'LC',
  id: number | null | undefined,
  fallback: string,
): string {
  if (typeof id !== 'number') {
    return fallback;
  }

  return response.Labels?.[`${type}_${id}`]?.Name ?? `${type}_${id}`;
}

function parseOfferDate(value: string | null | undefined): Date | null {
  if (!value) {
    return null;
  }

  const normalizedValue = value.replace(/\.\d+$/, '');
  const date = new Date(normalizedValue);

  return Number.isNaN(date.getTime()) ? null : date;
}

function formatOfferDate(date: Date): string {
  const day = date.getDate();
  const month = date.getMonth() + 1;
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');

  return `${day}.${month}. ${hours}:${minutes}`;
}
