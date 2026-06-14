import { MatchOdds } from './offer-odd.interface';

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
