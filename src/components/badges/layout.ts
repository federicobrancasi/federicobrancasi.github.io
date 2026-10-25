import type { Vector3Tuple } from 'three';
import type { BadgeEntry } from '@/content/badges';
import { BADGE_DIMENSIONS, SEGMENT_COUNT, SEGMENT_LENGTH } from './dimensions';

/** Vertical field of view of the camera, in degrees. */
export const FOV = 25;
const TAN_HALF_FOV = Math.tan(((FOV / 2) * Math.PI) / 180);
/** Distance from a lanyard's anchor down to the bottom edge of the tallest hanging badge. */
const HANGING_LENGTH =
  SEGMENT_COUNT * SEGMENT_LENGTH + Math.max(...Object.values(BADGE_DIMENSIONS).map((d) => d.pivotY + d.holderHeight / 2));
/** Anchors sit just above the top edge so the strap enters the frame from outside. */
const ANCHOR_CLEARANCE = 0.5;
const BOTTOM_MARGIN = 1.7;
const MIN_VISIBLE_HEIGHT = HANGING_LENGTH - ANCHOR_CLEARANCE + BOTTOM_MARGIN;

/** Gaps between neighbouring sleeves: apart on wide screens, overlapping on narrow ones (less with `spread`). */
const ROW_GAP = 0.6;
const OVERLAP_GAP = -0.8;
const SPREAD_GAP = -0.3;
/** Depth between neighbouring badges: barely any on wide screens, more where they overlap. */
const ROW_DEPTH_STEP = 0.08;
const OVERLAP_DEPTH_STEP = 0.3;
/** With `spread`, badges spin in place, so they hang far enough apart in depth to spin clear of each other. */
const SPREAD_DEPTH_STEP = 1.2;
/** How far a badge in the carousel's middle hangs in front of the others, beyond half its width, to spin clear. */
const SPIN_CLEARANCE = 0.15;
/** The carousel takes over from `front` once this many badges hang. */
const CAROUSEL_MIN = 3;

/**
 * How badges respond to touches where they overlap, on narrow screens. Three variations are on trial, picked with
 * `?tap=` on the page (see Badges.tsx):
 * - `front`: the touched badge is drawn in front of the others, in its place in the row.
 * - `spread`: the badges overlap less, so they hang smaller, and spin in place.
 * - `carousel`: the touched badge swaps places with the one in the middle, which hangs in front of the others.
 */
export type TapVariation = 'front' | 'spread' | 'carousel';

/**
 * The hanging badges' arrangement after touches, or null before any: for `front` (and `carousel` with fewer than three
 * badges), the badges from back to front; for `carousel`, from left to right. `spread` keeps none.
 */
export type Arrangement = number[] | null;

export interface WallLayout {
  cameraZ: number;
  /** Height of the wall the camera shows, in scene units; the screen's height maps to it. */
  visibleHeight: number;
  /** On narrow screens the badges overlap: they hang at different depths and pass through each other. */
  overlapping: boolean;
  variation: TapVariation;
  /** The badges' sleeve widths, and the gap between neighbours in a row (negative where they overlap). */
  widths: number[];
  gap: number;
  parkY: number;
  /** The middle of the hanging sleeves, in scene units below the top edge of the screen. */
  sleevesMiddle: number;
}

/** Where each badge's lanyard is anchored, and the badge drawn over all the others, if any (see BadgeWall). */
export interface BadgePlacement {
  targets: Vector3Tuple[];
  onTop: number | null;
}

/** Centers a row of badges with the given sleeve widths and gap between neighbours (negative overlaps). */
function rowPositions(widths: number[], gap: number): number[] {
  const xs = [0];
  for (let i = 1; i < widths.length; i++) {
    xs.push(xs[i - 1] + (widths[i - 1] + widths[i]) / 2 + gap);
  }
  const center = (xs[0] - widths[0] / 2 + xs[xs.length - 1] + widths[widths.length - 1] / 2) / 2;
  return xs.map((x) => x - center);
}

const range = (count: number) => Array.from({ length: count }, (_, i) => i);

/** The carousel's order before any touches: the newest badge in the middle, the others in order around it. */
function carouselOrder(count: number): number[] {
  const order = range(count - 1);
  order.splice(Math.floor(count / 2), 0, count - 1);
  return order;
}

/** How far in front of the wall a badge can hang, for the variation, with this many badges. */
function frontmostDepth(variation: TapVariation, widths: number[]): number {
  const last = widths.length - 1;
  if (variation === 'spread') {
    return last * SPREAD_DEPTH_STEP;
  }
  return Math.max(last * OVERLAP_DEPTH_STEP, variation === 'carousel' ? Math.max(...widths) / 2 + SPIN_CLEARANCE : 0);
}

/**
 * Fits the camera so the full row of badges is visible. On narrow screens the badges overlap and hang
 * at different depths, newest in front, instead of shrinking until they are unreadable.
 */
export function computeLayout(width: number, height: number, badges: BadgeEntry[], variation: TapVariation): WallLayout {
  const aspect = width / Math.max(height, 1);
  const overlapping = aspect < 0.9;
  const gap = overlapping ? (variation === 'spread' ? SPREAD_GAP : OVERLAP_GAP) : ROW_GAP;
  const margin = overlapping ? 0.45 : 1.6;
  const widths = badges.map((badge) => BADGE_DIMENSIONS[badge.orientation].holderWidth);
  const row = rowPositions(widths, gap);
  const rowWidth = row[row.length - 1] + widths[widths.length - 1] / 2 - (row[0] - widths[0] / 2);
  let visibleHeight = Math.max(MIN_VISIBLE_HEIGHT, (rowWidth + margin) / aspect);
  if (overlapping) {
    // A badge hanging in front of the wall looks bigger (see placeBadges), so there's room for the widest one to hang
    // as far forward as a badge can at either end (a fixed point: the camera's distance depends on the fit).
    const depth = frontmostDepth(variation, widths);
    const widest = Math.max(...widths);
    for (let round = 0; round < 2; round++) {
      const cameraZ = visibleHeight / 2 / TAN_HALF_FOV;
      const growth = widest * (cameraZ / (cameraZ - depth) - 1);
      visibleHeight = Math.max(MIN_VISIBLE_HEIGHT, (rowWidth + growth + margin) / aspect);
    }
  }
  const top = visibleHeight / 2;
  // Sleeves hang from their pivot, the rope's length below the anchor.
  const drops = badges.map((badge) => {
    const { pivotY, holderHeight } = BADGE_DIMENSIONS[badge.orientation];
    const pivot = SEGMENT_COUNT * SEGMENT_LENGTH - ANCHOR_CLEARANCE;
    return [pivot + pivotY - holderHeight / 2, pivot + pivotY + holderHeight / 2];
  });
  return {
    cameraZ: top / TAN_HALF_FOV,
    visibleHeight,
    overlapping,
    variation,
    widths,
    gap,
    // Just high enough that parked badges and their shadows on the wall stay out of view.
    parkY: top + HANGING_LENGTH + 2,
    sleevesMiddle: (Math.min(...drops.map(([upper]) => upper)) + Math.max(...drops.map(([, lower]) => lower))) / 2,
  };
}

/** Where the first `count` badges hang (x and depth) in the arrangement, and the badge drawn over the others. */
function arrangeRow(layout: WallLayout, count: number, arrangement: Arrangement) {
  const { widths, gap, overlapping, variation } = layout;
  const natural = range(count);
  if (overlapping && variation === 'carousel' && count >= CAROUSEL_MIN) {
    const order = arrangement ?? carouselOrder(count);
    const middleSlot = Math.floor(count / 2);
    // Centered on the badge in the middle; a wide badge at a side can reach a little past the edge of the screen.
    const row = rowPositions(order.map((badge) => widths[badge]), gap);
    const xs = row.map((x) => x - row[middleSlot]);
    const middle = order[middleSlot];
    const places: Array<[number, number]> = [];
    order.forEach((badge, slot) => {
      places[badge] = [xs[slot], badge === middle ? widths[badge] / 2 + SPIN_CLEARANCE : 0];
    });
    return { places, onTop: middle };
  }
  const xs = rowPositions(natural.map((badge) => widths[badge]), gap);
  if (!overlapping || variation === 'spread') {
    const step = overlapping ? SPREAD_DEPTH_STEP : ROW_DEPTH_STEP;
    return { places: natural.map((badge): [number, number] => [xs[badge], badge * step]), onTop: null };
  }
  // A stack from back to front, whose top badge is drawn over the others, so it can spin without passing through them.
  const stack = arrangement ?? natural;
  return {
    places: natural.map((badge): [number, number] => [xs[badge], stack.indexOf(badge) * OVERLAP_DEPTH_STEP]),
    onTop: count > 1 ? stack[stack.length - 1] : null,
  };
}

/**
 * Hanging badges are centered as a row, in their arrangement; badges still to drop in wait directly above the place
 * they will drop into, as the newest badge. Where badges overlap, those hanging in front of the wall are moved in by
 * perspective, so the row lines up on screen as if all hung at the wall, with the closer badges just a little bigger.
 */
export function placeBadges(layout: WallLayout, activeCount: number, arrangement: Arrangement): BadgePlacement {
  const hanging = arrangeRow(layout, activeCount, arrangement);
  const top = layout.visibleHeight / 2;
  const targets = layout.widths.map((_, index): Vector3Tuple => {
    const active = index < activeCount;
    const [x, z] = (active ? hanging : arrangeRow(layout, index + 1, null)).places[index];
    const scale = layout.overlapping ? (layout.cameraZ - z) / layout.cameraZ : 1;
    return [x * scale, active ? top * scale + ANCHOR_CLEARANCE : layout.parkY, z];
  });
  return { targets, onTop: hanging.onTop };
}

/** The arrangement after a hanging badge is touched (clicked, tapped or grabbed). */
export function touchBadge(variation: TapVariation, count: number, arrangement: Arrangement, touched: number): Arrangement {
  if (variation === 'spread' || touched >= count) {
    return arrangement;
  }
  if (variation === 'carousel' && count >= CAROUSEL_MIN) {
    const order = [...(arrangement ?? carouselOrder(count))];
    const slot = order.indexOf(touched);
    const middle = Math.floor(count / 2);
    [order[slot], order[middle]] = [order[middle], order[slot]];
    return order;
  }
  return [...(arrangement ?? range(count)).filter((badge) => badge !== touched), touched];
}
