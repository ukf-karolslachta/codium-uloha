import { SelectedOdd } from './offer-odd.interface';
import { SportGroup } from './offer-group.interface';

export interface OfferViewModel {
  sports: SportGroup[];
  matchCount: number;
  leagueCount: number;
  hiddenLeagueKeys: readonly string[];
  highlightedRate: number | null;
  highlightRates: readonly number[];
  selectedOdds: readonly SelectedOdd[];
  selectedTotalRate: number | null;
  loading: boolean;
  error: string | null;
}
