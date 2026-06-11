import { OfferEventDto } from './offer-event.dto';
import { OfferLabelDto } from './offer-label.dto';
import { OfferOddDto } from './offer-odd.dto';

export class OfferResponseDto {
  EventChanceTypes?: OfferEventDto[] | null;
  Odds?: Record<string, OfferOddDto> | null;
  Labels?: Record<string, OfferLabelDto> | null;
  BetradarTeams?: Record<string, number | null> | null;
  LocalizedTips?: Record<string, string | null> | null;
  RelatedEvents?: Record<string, unknown> | null;
}
