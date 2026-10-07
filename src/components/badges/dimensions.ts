import type { BadgeOrientation } from '@/content/badges';

/**
 * Badge geometry in scene units. Cards follow ISO/IEC 7810 ID-1 (85.6 x 54 mm, 3.18 mm corners) so
 * photographed badges map onto them without distortion; the short side is 1.6 units.
 */
export interface BadgeDimensions {
  cardWidth: number;
  cardHeight: number;
  cardRadius: number;
  cardDepth: number;
  /** Clear vinyl sleeve around the card, with a zip strip, a slot and two holes at the top. */
  holderWidth: number;
  holderHeight: number;
  holderRadius: number;
  /** Air gap between the card faces and the sleeve. */
  holderGap: number;
  /** The card rests at the bottom of the sleeve; this is its center relative to the sleeve center. */
  cardCenterY: number;
  slotY: number;
  slotWidth: number;
  slotHeight: number;
  holeX: number;
  holeRadius: number;
  /** Center of the lanyard's swivel ring, which the badge pivots around, above the sleeve. */
  pivotY: number;
}

const CARD_SHORT = 1.6;
const CARD_LONG = CARD_SHORT * (85.6 / 54);

function createDimensions(orientation: BadgeOrientation): BadgeDimensions {
  const cardWidth = orientation === 'portrait' ? CARD_SHORT : CARD_LONG;
  const cardHeight = orientation === 'portrait' ? CARD_LONG : CARD_SHORT;
  const holderWidth = cardWidth + 0.16;
  const holderHeight = cardHeight + 0.44;
  return {
    cardWidth,
    cardHeight,
    cardRadius: CARD_SHORT * (3.18 / 54),
    cardDepth: 0.016,
    holderWidth,
    holderHeight,
    holderRadius: 0.09,
    holderGap: 0.012,
    cardCenterY: -holderHeight / 2 + 0.08 + cardHeight / 2,
    slotY: holderHeight / 2 - 0.16,
    slotWidth: 0.5,
    slotHeight: 0.09,
    holeX: holderWidth / 2 - 0.22,
    holeRadius: 0.065,
    pivotY: holderHeight / 2 + 0.22,
  };
}

export const BADGE_DIMENSIONS: Record<BadgeOrientation, BadgeDimensions> = {
  portrait: createDimensions('portrait'),
  landscape: createDimensions('landscape'),
};

/** Lanyard rope: three segments between the anchor and the swivel. */
export const SEGMENT_LENGTH = 1;
export const SEGMENT_COUNT = 3;

/** Strap and metal hardware, the same for every badge. */
export const STRAP_WIDTH = 0.22;
export const RING_RADIUS = 0.045;
export const WIRE_RADIUS = 0.011;
