import { computed, inject } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { catchError, EMPTY, pipe, switchMap, tap } from 'rxjs';
import { OfferOddDto, OfferResponseDto } from '../../dto/offer.dto';
import {
  DISPLAYED_TIP_TYPES,
  DisplayedTipType,
  HighlightableGroup,
  LeagueGroup,
  MatchOdds,
  OfferMatch,
  OfferViewModel,
  SelectedOdd,
  SportGroup,
} from '../../interfaces/offer.interface';
import { OfferApiService } from '../offer-api.service';

export interface OfferState {
  response: OfferResponseDto | null;
  loading: boolean;
  error: string | null;
  hiddenLeagueKeys: readonly string[];
  highlightedRate: number | null;
  selectedOdds: readonly SelectedOdd[];
}

const initialOfferState: OfferState = {
  response: null,
  loading: false,
  error: null,
  hiddenLeagueKeys: [],
  highlightedRate: null,
  selectedOdds: [],
};

export const OfferStore = signalStore(
  { providedIn: 'root' },
  withState<OfferState>(initialOfferState),
  withComputed(({ response, hiddenLeagueKeys, highlightedRate, selectedOdds, loading, error }) => {
    const matches = computed(() => normalizeMatches(response()));
    const highlightRates = computed(() => getHighlightRates(response()));
    const selectedTotalRate = computed(() => {
      const odds = selectedOdds();

      return odds.length ? odds.reduce((total, odd) => total * odd.rate, 1) : null;
    });
    const sports = computed(() => groupMatches(matches(), highlightedRate()));

    return {
      hasResponse: computed(() => response() !== null),
      matches,
      highlightRates,
      selectedTotalRate,
      sports,
      viewModel: computed((): OfferViewModel => {
        const currentSports = sports();

        return {
          sports: currentSports,
          hiddenLeagueKeys: hiddenLeagueKeys(),
          highlightedRate: highlightedRate(),
          highlightRates: highlightRates(),
          selectedOdds: selectedOdds(),
          selectedTotalRate: selectedTotalRate(),
          loading: loading(),
          error: error(),
          matchCount: currentSports.reduce((total, sport) => total + sport.matchCount, 0),
          leagueCount: currentSports.reduce((total, sport) => total + sport.leagues.length, 0),
        };
      }),
    };
  }),
  withMethods((store, offerApi = inject(OfferApiService)) => {
    const loadOffers = rxMethod<void>(
      pipe(
        tap(() => patchState(store, { loading: true, error: null })),
        switchMap(() =>
          offerApi.getOffer().pipe(
            tap((response) =>
              patchState(store, {
                response,
                loading: false,
                error: null,
                highlightedRate: null,
                hiddenLeagueKeys: [],
              }),
            ),
            catchError((error: unknown) => {
              patchState(store, {
                loading: false,
                error: getErrorMessage(error),
              });

              return EMPTY;
            }),
          ),
        ),
      ),
    );

    return {
      loadOffers(): void {
        loadOffers(undefined);
      },
      toggleLeague(leagueKey: string): void {
        patchState(store, {
          hiddenLeagueKeys: store.hiddenLeagueKeys().includes(leagueKey)
            ? store.hiddenLeagueKeys().filter((key) => key !== leagueKey)
            : [...store.hiddenLeagueKeys(), leagueKey],
        });
      },
      cycleHighlightedOdd(): void {
        const rates = store.highlightRates();

        if (!rates.length) {
          patchState(store, { highlightedRate: null });
          return;
        }

        const currentRate = store.highlightedRate();
        const currentIndex = currentRate === null ? -1 : rates.indexOf(currentRate);
        const nextRate = rates[(currentIndex + 1) % rates.length];

        patchState(store, {
          highlightedRate: nextRate,
          hiddenLeagueKeys: [],
        });
      },
      toggleOddSelection(selection: SelectedOdd): void {
        const selectedOdds = store.selectedOdds();
        const currentSelection = selectedOdds.find(
          (odd) => odd.eventChanceTypeId === selection.eventChanceTypeId,
        );

        patchState(store, {
          selectedOdds:
            currentSelection?.oddsId === selection.oddsId
              ? selectedOdds.filter((odd) => odd.eventChanceTypeId !== selection.eventChanceTypeId)
              : [
                  ...selectedOdds.filter(
                    (odd) => odd.eventChanceTypeId !== selection.eventChanceTypeId,
                  ),
                  selection,
                ],
        });
      },
      removeOddSelection(eventChanceTypeId: number): void {
        patchState(store, {
          selectedOdds: store
            .selectedOdds()
            .filter((odd) => odd.eventChanceTypeId !== eventChanceTypeId),
        });
      },
      clearTicket(): void {
        patchState(store, { selectedOdds: [] });
      },
    };
  }),
);

function getHighlightRates(response: OfferResponseDto | null): number[] {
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

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === 'object' && error !== null && 'message' in error) {
    return String(error.message);
  }

  return 'Nepodarilo sa nacitat ponuku.';
}
