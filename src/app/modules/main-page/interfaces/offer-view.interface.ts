export const DISPLAYED_TIP_TYPES = ['1', 'X', '2', '1X', 'X2'] as const;

export type DisplayedTipType = (typeof DISPLAYED_TIP_TYPES)[number];
export type SportFilterKey = 'all' | 'football' | 'hockey' | 'tennis' | 'other';

export interface OddCell {
  key: string;
  oddsId: number;
  rate: number;
  status: string;
  tipType: DisplayedTipType;
}

export type MatchOdds = Record<DisplayedTipType, OddCell | null>;

export interface OfferMatch {
  id: number;
  eventChanceTypeId: number;
  name: string;
  eventDate: string;
  timestamp: number;
  formattedDate: string;
  sportId: number;
  sport: string;
  regionId: number;
  region: string;
  leagueId: number;
  league: string;
  leagueKey: string;
  odds: MatchOdds;
}

export interface HighlightableGroup {
  matchCount: number;
  highlightedMatchCount: number;
}

export interface LeagueGroup extends HighlightableGroup {
  key: string;
  sportId: number;
  sport: string;
  regionId: number;
  region: string;
  leagueId: number;
  league: string;
  matches: OfferMatch[];
}

export interface SportGroup extends HighlightableGroup {
  sportId: number;
  sport: string;
  leagues: LeagueGroup[];
}

export interface FilterLeagueItem {
  key: string;
  league: string;
  region: string;
  sportFilterKey: Exclude<SportFilterKey, 'all'>;
  matchCount: number;
}

export interface FilterSportItem {
  key: SportFilterKey;
  label: string;
  translationKey: string;
  matchCount: number;
  leagueCount: number;
  leagues: FilterLeagueItem[];
}

export interface SelectedOdd {
  eventChanceTypeId: number;
  eventName: string;
  oddsId: number;
  rate: number;
  tipType: DisplayedTipType;
}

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
