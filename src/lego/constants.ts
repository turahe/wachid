export const SECTION_IDS = [
  'hero',
  'curiosity',
  'codesystem',
  'problems',
  'architecture',
  'invisible',
  'ai',
  'projects',
  'philosophy',
  'contact',
] as const;

export type SectionId = (typeof SECTION_IDS)[number];

/** Stud pitch in world units. */
export const UNIT = 0.38;
/** Standard brick height. */
export const BRICK = 0.36;
/** Plate height. */
export const PLATE = 0.12;
export const STUD_H = 0.07;
export const STUD_R = 0.105;

/** Distance between district origins, in studs. */
export const DISTRICT_SPACING = 64;

export function districtOriginZ(index: number): number {
  return -index * DISTRICT_SPACING;
}
