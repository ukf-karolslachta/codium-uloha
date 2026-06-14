export const DISPLAYED_TIP_TYPES = ['1', 'X', '2', '1X', 'X2'] as const;

export type DisplayedTipType = (typeof DISPLAYED_TIP_TYPES)[number];
