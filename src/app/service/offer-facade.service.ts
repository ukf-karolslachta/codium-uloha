import { computed, inject, Injectable, signal } from '@angular/core';
import { Store } from '@ngrx/store';
import {
  DISPLAYED_TIP_TYPES,
  LeagueGroup,
  OddCell,
  OfferMatch,
  SelectedOdd,
} from '../modules/main-page/interfaces/offer-view.interface';
import { OfferActions } from '../modules/main-page/store/offer.actions';
import {
  selectOfferHasResponse,
  selectOfferLoading,
  selectOfferViewModel,
} from '../modules/main-page/store/offer.selectors';

@Injectable({ providedIn: 'root' })
export class OfferFacadeService {
  private readonly store = inject(Store);
  private readonly currencyFormatter = new Intl.NumberFormat('sk-SK', {
    currency: 'EUR',
    minimumFractionDigits: 2,
    style: 'currency',
  });

  readonly tipTypes = DISPLAYED_TIP_TYPES;
  readonly viewModel = this.store.selectSignal(selectOfferViewModel);
  readonly hasResponse = this.store.selectSignal(selectOfferHasResponse);
  readonly loading = this.store.selectSignal(selectOfferLoading);
  readonly isBetslipOpen = signal(false);
  readonly stakeAmount = signal(0);
  readonly hiddenLeagueKeys = computed(() => new Set(this.viewModel().hiddenLeagueKeys));
  readonly selectedOddIds = computed(() => new Set(this.viewModel().selectedOdds.map((odd) => odd.oddsId)));
  readonly potentialReturn = computed(() => {
    const totalRate = this.viewModel().selectedTotalRate;

    return totalRate === null ? 0 : this.stakeAmount() * totalRate;
  });
  readonly visibleMatchCount = computed(() => {
    const hiddenLeagueKeys = this.hiddenLeagueKeys();

    return this.viewModel().sports.reduce(
      (total, sport) =>
        total +
        sport.leagues.reduce((sportTotal, league) => {
          return hiddenLeagueKeys.has(league.key) ? sportTotal : sportTotal + league.matchCount;
        }, 0),
      0,
    );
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
  }

  toggleLeague(league: LeagueGroup): void {
    this.store.dispatch(OfferActions.toggleLeague({ leagueKey: league.key }));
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

    this.store.dispatch(OfferActions.removeOddSelection({ eventChanceTypeId: selection.eventChanceTypeId }));

    if (shouldCloseTicket) {
      this.stakeAmount.set(0);
      this.hideBetslip();
    }
  }

  updateStakeAmount(value: string): void {
    const normalizedValue = Number(value.replace(',', '.'));
    this.stakeAmount.set(Number.isFinite(normalizedValue) && normalizedValue > 0 ? normalizedValue : 0);
  }

  isLeagueHidden(league: LeagueGroup): boolean {
    return this.hiddenLeagueKeys().has(league.key);
  }

  isOddSelectable(odd: OddCell | null): boolean {
    return odd?.status === 'active';
  }

  isOddSelected(odd: OddCell | null): boolean {
    return odd !== null && this.selectedOddIds().has(odd.oddsId);
  }

  isOddHighlighted(odd: OddCell | null): boolean {
    const highlightedRate = this.viewModel().highlightedRate;
    return odd !== null && highlightedRate !== null && odd.rate === highlightedRate;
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
}
