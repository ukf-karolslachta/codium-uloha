export type SportFilterKey = 'all' | 'football' | 'hockey' | 'tennis' | 'other';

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
