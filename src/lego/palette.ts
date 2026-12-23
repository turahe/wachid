/** Plastic brick colors — original palette, not a trademark set. */
export const BRICK_COLOR = {
  grass: 0x3d8c40,
  grassDark: 0x2f6e32,
  road: 0x5c6168,
  roadLine: 0xd8dde3,
  path: 0xc4b49a,
  white: 0xf2f0ea,
  black: 0x1c1e22,
  dark: 0x2a2e35,
  gray: 0x8b919a,
  lightGray: 0xc5c9d0,
  brown: 0x6b4423,
  tan: 0xc4a574,
  red: 0xc4282d,
  orange: 0xe07020,
  yellow: 0xf0c419,
  lime: 0x7cb518,
  green: 0x2e8b4a,
  cyan: 0x00a8c8,
  blue: 0x2a62b8,
  navy: 0x1a3358,
  violet: 0x7b4fd6,
  magenta: 0xb43d8a,
  amber: 0xe09a1a,
  screen: 0x14d4f0,
} as const;

export type BrickColor = (typeof BRICK_COLOR)[keyof typeof BRICK_COLOR];
