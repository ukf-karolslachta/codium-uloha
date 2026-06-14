import { BreakpointObserver } from '@angular/cdk/layout';
import { computed, inject, Injectable, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import type { MatDrawerMode } from '@angular/material/sidenav';
import { Store } from '@ngrx/store';
import { map } from 'rxjs';
import {
  DISPLAYED_TIP_TYPES,
  FilterLeagueItem,
  FilterSportItem,
  LeagueGroup,
  OddCell,
  OfferMatch,
  SelectedOdd,
  SportFilterKey,
  SportGroup,
} from '../interfaces/offer.interface';
import { OfferActions } from './store/offer.actions';
import {
  selectOfferHasResponse,
  selectOfferLoading,
  selectOfferViewModel,
} from './store/offer.selectors';

@Injectable({ providedIn: 'root' })
export class OfferFacadeService {
  private readonly store = inject(Store);
  private readonly breakpointObserver = inject(BreakpointObserver);
  private readonly currencyFormatter = new Intl.NumberFormat('sk-SK', {
    currency: 'EUR',
    minimumFractionDigits: 2,
    style: 'currency',
  });

  readonly tipTypes = DISPLAYED_TIP_TYPES;
  readonly viewModel = this.store.selectSignal(selectOfferViewModel);
  readonly hasResponse = this.store.selectSignal(selectOfferHasResponse);
  readonly loading = this.store.selectSignal(selectOfferLoading);
  readonly isFilterMenuOpen = signal(true);
  readonly isFilterSidenavOver = toSignal(
    this.breakpointObserver.observe('(max-width: 920px)').pipe(map((state) => state.matches)),
    { initialValue: false },
  );
  readonly filterSidenavMode = computed<MatDrawerMode>(() =>
    this.isFilterSidenavOver() ? 'over' : 'side',
  );
  readonly selectedSportFilter = signal<SportFilterKey>('all');
  readonly selectedLeagueFilterKey = signal<string | null>(null);
  readonly expandedSportFilterKey = signal<SportFilterKey | null>(null);
  readonly expandedSportPanelIds = signal<ReadonlySet<number>>(new Set());
  readonly closedSportPanelIds = signal<ReadonlySet<number>>(new Set());
  readonly isBetslipOpen = signal(false);
  readonly stakeAmount = signal(0);
  readonly hiddenLeagueKeys = computed(() => new Set(this.viewModel().hiddenLeagueKeys));
  readonly selectedOddIds = computed(
    () => new Set(this.viewModel().selectedOdds.map((odd) => odd.oddsId)),
  );
  readonly selectedEventChanceTypeIds = computed(
    () => new Set(this.viewModel().selectedOdds.map((odd) => odd.eventChanceTypeId)),
  );
  readonly sportFilters = computed(() => this.createSportFilters(this.viewModel().sports));
  readonly displayedSports = computed(() => this.filterSports(this.viewModel().sports));
  readonly filteredMatchCount = computed(() =>
    this.displayedSports().reduce((total, sport) => total + sport.matchCount, 0),
  );
  readonly potentialReturn = computed(() => {
    const totalRate = this.viewModel().selectedTotalRate;

    return totalRate === null ? 0 : this.stakeAmount() * totalRate;
  });

  loadOffers(): void {
    this.store.dispatch(OfferActions.loadOffers());
  }

  loadOffersIfNeeded(): void {
    if (!this.hasResponse() && !this.loading()) {
      this.loadOffers();
    }
  }

  reloadOffers(): void {
    this.loadOffers();
  }

  cycleHighlightedOdd(): void {
    this.store.dispatch(OfferActions.cycleHighlightedOdd());
    this.selectedSportFilter.set('all');
    this.selectedLeagueFilterKey.set(null);
    this.expandedSportFilterKey.set(null);
    this.closedSportPanelIds.set(new Set());
    this.expandedSportPanelIds.set(
      new Set(
        this.viewModel()
          .sports.filter((sport) => sport.highlightedMatchCount > 0)
          .map((sport) => sport.sportId),
      ),
    );
  }

  toggleFilterMenu(): void {
    this.isFilterMenuOpen.update((isOpen) => !isOpen);
  }

  setFilterMenuOpen(isOpen: boolean): void {
    this.isFilterMenuOpen.set(isOpen);
  }

  hideFilterMenu(): void {
    this.isFilterMenuOpen.set(false);
  }

  selectSportFilter(filterKey: SportFilterKey): void {
    this.selectedSportFilter.set(filterKey);
    this.selectedLeagueFilterKey.set(null);

    if (filterKey === 'all') {
      this.expandedSportFilterKey.set(null);
      return;
    }

    this.expandedSportFilterKey.update((expandedKey) =>
      expandedKey === filterKey ? null : filterKey,
    );
  }

  selectLeagueFilter(
    league: LeagueGroup | { key: string; sportFilterKey?: Exclude<SportFilterKey, 'all'> },
  ): void {
    const sportFilterKey =
      'sportFilterKey' in league && league.sportFilterKey ? league.sportFilterKey : 'football';

    this.selectedSportFilter.set(sportFilterKey);
    this.expandedSportFilterKey.set(sportFilterKey);
    this.selectedLeagueFilterKey.set(league.key);
    if (this.hiddenLeagueKeys().has(league.key)) {
      this.store.dispatch(OfferActions.toggleLeague({ leagueKey: league.key }));
    }
  }

  clearFilters(): void {
    this.selectSportFilter('all');
  }

  toggleLeague(league: LeagueGroup): void {
    this.store.dispatch(OfferActions.toggleLeague({ leagueKey: league.key }));
  }

  expandLeague(league: LeagueGroup): void {
    if (this.isLeagueHidden(league)) {
      this.toggleLeague(league);
    }
  }

  collapseLeague(league: LeagueGroup): void {
    if (!this.isLeagueHidden(league)) {
      this.toggleLeague(league);
    }
  }

  toggleOddSelection(match: OfferMatch, odd: OddCell | null): void {
    if (!odd || odd.status !== 'active') {
      return;
    }

    this.store.dispatch(
      OfferActions.toggleOddSelection({
        selection: {
          eventChanceTypeId: match.eventChanceTypeId,
          eventName: match.name,
          oddsId: odd.oddsId,
          rate: odd.rate,
          tipType: odd.tipType,
        },
      }),
    );
    this.isBetslipOpen.set(true);
  }

  showBetslip(): void {
    if (this.viewModel().selectedOdds.length) {
      this.isBetslipOpen.set(true);
    }
  }

  hideBetslip(): void {
    this.isBetslipOpen.set(false);
  }

  clearTicket(): void {
    this.store.dispatch(OfferActions.clearTicket());
    this.stakeAmount.set(0);
    this.hideBetslip();
  }

  removeOddSelection(selection: SelectedOdd): void {
    const shouldCloseTicket = this.viewModel().selectedOdds.length <= 1;

    this.store.dispatch(
      OfferActions.removeOddSelection({ eventChanceTypeId: selection.eventChanceTypeId }),
    );

    if (shouldCloseTicket) {
      this.stakeAmount.set(0);
      this.hideBetslip();
    }
  }

  updateStakeAmount(value: string): void {
    const normalizedValue = Number(value.replace(',', '.'));
    this.stakeAmount.set(
      Number.isFinite(normalizedValue) && normalizedValue > 0 ? normalizedValue : 0,
    );
  }

  isLeagueHidden(league: LeagueGroup): boolean {
    return this.hiddenLeagueKeys().has(league.key);
  }

  isSportFilterActive(filter: FilterSportItem): boolean {
    return this.selectedSportFilter() === filter.key && this.selectedLeagueFilterKey() === null;
  }

  isLeagueFilterActive(league: LeagueGroup | { key: string }): boolean {
    return this.selectedLeagueFilterKey() === league.key;
  }

  isSportFilterExpanded(filter: FilterSportItem): boolean {
    return filter.leagues.length > 0 && this.expandedSportFilterKey() === filter.key;
  }

  expandSportPanel(sport: SportGroup): void {
    this.expandedSportPanelIds.update((sportIds) => new Set(sportIds).add(sport.sportId));
    this.closedSportPanelIds.update((sportIds) => {
      const nextSportIds = new Set(sportIds);
      nextSportIds.delete(sport.sportId);

      return nextSportIds;
    });
  }

  collapseSportPanel(sport: SportGroup): void {
    this.expandedSportPanelIds.update((sportIds) => {
      const nextSportIds = new Set(sportIds);
      nextSportIds.delete(sport.sportId);

      return nextSportIds;
    });
    this.closedSportPanelIds.update((sportIds) => new Set(sportIds).add(sport.sportId));
  }

  isSportPanelExpanded(sport: SportGroup, index: number): boolean {
    if (this.expandedSportPanelIds().has(sport.sportId)) {
      return true;
    }

    if (this.closedSportPanelIds().has(sport.sportId)) {
      return false;
    }

    return this.viewModel().highlightedRate !== null
      ? sport.highlightedMatchCount > 0
      : index === 0;
  }

  isLeaguePanelExpanded(league: LeagueGroup): boolean {
    return this.viewModel().highlightedRate !== null
      ? league.highlightedMatchCount > 0 && !this.isLeagueHidden(league)
      : !this.isLeagueHidden(league);
  }

  isOddSelectable(odd: OddCell | null): boolean {
    return odd?.status === 'active';
  }

  isOddSelected(odd: OddCell | null): boolean {
    return odd !== null && this.selectedOddIds().has(odd.oddsId);
  }

  isMatchSelected(match: OfferMatch): boolean {
    return this.selectedEventChanceTypeIds().has(match.eventChanceTypeId);
  }

  isOddHighlighted(odd: OddCell | null): boolean {
    const highlightedRate = this.viewModel().highlightedRate;
    return odd !== null && highlightedRate !== null && odd.rate === highlightedRate;
  }

  selectedOddCountInLeague(league: LeagueGroup): number {
    const selectedEventIds = this.selectedEventChanceTypeIds();

    return league.matches.reduce(
      (total, match) => total + (selectedEventIds.has(match.eventChanceTypeId) ? 1 : 0),
      0,
    );
  }

  formatOdd(rate: number | null): string {
    return rate === null ? '-' : rate.toFixed(2);
  }

  formatMoney(amount: number): string {
    return this.currencyFormatter.format(amount);
  }

  sportAccent(index: number): string {
    const accents = ['#0f766e', '#b45309', '#2563eb', '#be123c', '#5b21b6'];
    return accents[index % accents.length];
  }

  private createSportFilters(sports: SportGroup[]): FilterSportItem[] {
    const preparedFilters: Array<Omit<FilterSportItem, 'matchCount' | 'leagueCount' | 'leagues'>> =
      [
        { key: 'all', label: 'Vsetky zapasy', translationKey: 'filters.all' },
        { key: 'football', label: 'Futbal', translationKey: 'filters.football' },
        { key: 'hockey', label: 'Hokej', translationKey: 'filters.hockey' },
        { key: 'tennis', label: 'Tenis', translationKey: 'filters.tennis' },
        { key: 'other', label: 'Ostatne sporty', translationKey: 'filters.other' },
      ];

    return preparedFilters.map((filter) => {
      const matchingSports =
        filter.key === 'all'
          ? sports
          : sports.filter((sport) => this.getSportFilterKey(sport) === filter.key);
      let leagues: FilterLeagueItem[] = [];

      if (filter.key !== 'all') {
        const sportFilterKey = filter.key;

        leagues = matchingSports
          .flatMap((sport) =>
            sport.leagues.map((league) => ({
              key: league.key,
              league: league.league,
              region: league.region,
              sportFilterKey,
              matchCount: league.matchCount,
            })),
          )
          .sort(
            (left, right) =>
              right.matchCount - left.matchCount || left.league.localeCompare(right.league),
          );
      }

      return {
        ...filter,
        leagueCount: matchingSports.reduce((total, sport) => total + sport.leagues.length, 0),
        leagues,
        matchCount: matchingSports.reduce((total, sport) => total + sport.matchCount, 0),
      };
    });
  }

  private filterSports(sports: SportGroup[]): SportGroup[] {
    const selectedSportFilter = this.selectedSportFilter();
    const selectedLeagueKey = this.selectedLeagueFilterKey();

    return sports
      .filter(
        (sport) =>
          selectedSportFilter === 'all' || this.getSportFilterKey(sport) === selectedSportFilter,
      )
      .map((sport) => {
        const leagues = selectedLeagueKey
          ? sport.leagues.filter((league) => league.key === selectedLeagueKey)
          : sport.leagues;

        return this.createSportWithLeagues(sport, leagues);
      })
      .filter((sport) => sport.leagues.length > 0);
  }

  private createSportWithLeagues(sport: SportGroup, leagues: LeagueGroup[]): SportGroup {
    return {
      ...sport,
      highlightedMatchCount: leagues.reduce(
        (total, league) => total + league.highlightedMatchCount,
        0,
      ),
      leagues,
      matchCount: leagues.reduce((total, league) => total + league.matchCount, 0),
    };
  }

  private getSportFilterKey(sport: SportGroup): Exclude<SportFilterKey, 'all'> {
    const sportName = this.normalizeSportName(sport.sport);

    if (
      sport.sportId === 54 ||
      sportName.includes('futbal') ||
      sportName.includes('football') ||
      sportName.includes('soccer')
    ) {
      return 'football';
    }

    if (sportName.includes('hokej') || sportName.includes('hockey')) {
      return 'hockey';
    }

    if (sportName.includes('tenis') || sportName.includes('tennis')) {
      return 'tennis';
    }

    return 'other';
  }

  private normalizeSportName(value: string): string {
    return value
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }
}
