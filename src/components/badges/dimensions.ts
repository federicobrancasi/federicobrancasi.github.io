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
  /** Center of the split ring through the slot, from which the sleeve hangs. */
  splitRingY: number;
  /** Inside of the lobster clasp's claw, where the split ring hangs. */
  claspY: number;
  /** Top of the clasp's swivel, which the badge pivots around, above the sleeve. */
  pivotY: number;
}

const CARD_SHORT = 1.6;
const CARD_LONG = CARD_SHORT * (85.6 / 54);

/** The strap, 15 mm wide like real lanyards; 0.03 units is about 1 mm. */
export const STRAP_WIDTH = 0.42;

/**
 * Lanyard hardware, modeled on a real CERN lanyard. On the badge: a split ring through the sleeve's slot and
 * a swivel lobster clasp, whose swivel is the pivot. On the strap, up from the pivot: the swivel's eye, a
 * D-ring with the strap folded over its bar and sewn down, and a side-release buckle.
 */
export const SPLIT_RING_RADIUS = 0.12;
export const SPLIT_RING_WIRE = 0.014;
/** From the inside of the clasp's claw up to the top of its swivel. */
export const CLASP_LENGTH = 0.49;
export const EYE_RADIUS = 0.055;
export const EYE_WIRE = 0.014;
export const D_RING_WIDTH = STRAP_WIDTH + 0.1;
export const D_RING_HEIGHT = 0.24;
export const D_RING_WIRE = 0.022;
/** Distances along the strap from the pivot: the D-ring's bar, where the strap starts, and the fold's sewn edge. */
export const STRAP_START = 2 * EYE_RADIUS + D_RING_HEIGHT;
export const FOLD_END = STRAP_START + 0.18;
/** Closer to the badge than on a real lanyard, so it shows on screen below the top edge. */
export const BUCKLE_CENTER = 0.98;
export const BUCKLE_LENGTH = 0.8;
export const BUCKLE_WIDTH = 0.56;

function createDimensions(orientation: BadgeOrientation): BadgeDimensions {
  const cardWidth = orientation === 'portrait' ? CARD_SHORT : CARD_LONG;
  const cardHeight = orientation === 'portrait' ? CARD_LONG : CARD_SHORT;
  const holderWidth = cardWidth + 0.16;
  const holderHeight = cardHeight + 0.44;
  const slotY = holderHeight / 2 - 0.16;
  const slotHeight = 0.09;
  // The sleeve hangs from the split ring by the top of its slot, and the ring from the clasp's claw.
  const splitRingY = slotY + slotHeight / 2 - SPLIT_RING_WIRE + SPLIT_RING_RADIUS;
  const claspY = splitRingY + SPLIT_RING_RADIUS - SPLIT_RING_WIRE;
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
    slotY,
    slotWidth: 0.5,
    slotHeight,
    holeX: holderWidth / 2 - 0.22,
    holeRadius: 0.065,
    splitRingY,
    claspY,
    pivotY: claspY + CLASP_LENGTH,
  };
}

export const BADGE_DIMENSIONS: Record<BadgeOrientation, BadgeDimensions> = {
  portrait: createDimensions('portrait'),
  landscape: createDimensions('landscape'),
};

/** Lanyard rope: three segments between the anchor and the swivel, shorter by as much as the hardware adds. */
export const SEGMENT_LENGTH = 0.88;
export const SEGMENT_COUNT = 3;
