/**
 * Shared badge dimensions in scene units. The card follows ISO/IEC 7810 ID-1 (85.6 x 54 mm, 3.18 mm corners)
 * so photographed badges map onto it without distortion.
 */
export const CARD_WIDTH = 1.6;
export const CARD_HEIGHT = CARD_WIDTH * (85.6 / 54);
export const CARD_RADIUS = CARD_WIDTH * (3.18 / 54);
export const CARD_DEPTH = 0.016;

/** Clear vinyl holder around the card, with a zip strip, a slot and two holes at the top. */
export const HOLDER_WIDTH = CARD_WIDTH + 0.16;
export const HOLDER_HEIGHT = CARD_HEIGHT + 0.44;
export const HOLDER_RADIUS = 0.09;
export const HOLDER_GAP = 0.012;
export const HOLDER_BOTTOM_MARGIN = 0.08;
export const CARD_CENTER_Y = -HOLDER_HEIGHT / 2 + HOLDER_BOTTOM_MARGIN + CARD_HEIGHT / 2;

export const SLOT_Y = HOLDER_HEIGHT / 2 - 0.16;
export const SLOT_WIDTH = 0.5;
export const SLOT_HEIGHT = 0.09;
export const HOLE_X = HOLDER_WIDTH / 2 - 0.22;
export const HOLE_RADIUS = 0.065;

/** Where the lanyard clip attaches, relative to the holder center. */
export const JOINT_Y = HOLDER_HEIGHT / 2 + 0.17;

/** Lanyard rope: three segments between the anchor and the clip. */
export const SEGMENT_LENGTH = 1;
export const SEGMENT_COUNT = 3;
