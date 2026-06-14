import { OfferMatch } from './offer-match.interface';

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
