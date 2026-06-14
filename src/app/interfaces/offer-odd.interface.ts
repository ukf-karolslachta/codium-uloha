import { DisplayedTipType } from './offer-tip.interface';

export interface OddCell {
  key: string;
  oddsId: number;
  rate: number;
  status: string;
  tipType: DisplayedTipType;
}

export type MatchOdds = Record<DisplayedTipType, OddCell | null>;

export interface SelectedOdd {
  eventChanceTypeId: number;
  eventName: string;
  oddsId: number;
  rate: number;
  tipType: DisplayedTipType;
}
