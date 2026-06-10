export interface OfferResponseDto {
  EventChanceTypes?: OfferEventDto[] | null;
  Odds?: Record<string, OfferOddDto> | null;
  Labels?: Record<string, OfferLabelDto> | null;
  BetradarTeams?: Record<string, number | null> | null;
  LocalizedTips?: Record<string, string | null> | null;
  RelatedEvents?: Record<string, unknown> | null;
}

export interface OfferEventDto {
  ActualGamePartID?: string | null;
  ActualGamePartTime?: number | null;
  BetBuilderID?: number | null;
  BetType?: string | null;
  BetradarSportID?: number | null;
  BetradarStatisticsUrl?: string | null;
  BetradarStatisticsUrn?: string | null;
  ChanceTypeID?: string | null;
  ChanceTypeName?: string | null;
  ChannelID?: string | null;
  CountryID?: string | null;
  EventChanceTypeID?: number | null;
  EventChanceTypeStatus?: string | null;
  EventDate?: string | null;
  EventID?: number | null;
  EventName?: string | null;
  EventType?: string | null;
  HasBetradarHostedStatistics?: boolean | null;
  HasMatchTracker?: boolean | null;
  HasStatistics?: boolean | null;
  LeagueCupID?: number | null;
  LiveBetting?: string | null;
  LiveBettingView?: number | null;
  LiveFeedReference?: number | null;
  Provider?: string | null;
  RegionID?: number | null;
  SeasonID?: number | null;
  SideBet?: number | null;
  SportEventID?: number | null;
  SportID?: number | null;
  Widgets?: string[] | null;
}

export interface OfferOddDto {
  CompetitorID?: number | null;
  EventChanceTypeID?: number | null;
  OddsID?: number | null;
  OddsRate?: number | null;
  PlayerID?: number | null;
  Status?: string | null;
  TipID?: string | null;
  TipType?: string | null;
  TipOrder?: string | null;
}

export interface OfferLabelDto {
  Typ?: string | null;
  ID?: number | null;
  LanguageID?: string | null;
  Name?: string | null;
  CountryID?: string | null;
}
