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

export interface WallLayout {
  cameraZ: number;
  /** Height of the wall the camera shows, in scene units; the screen's height maps to it. */
  visibleHeight: number;
  /** Anchor x positions: rows[k] holds the slots of badges 0..k when k + 1 badges hang. */
  rows: number[][];
  depthStep: number;
  restY: number;
  parkY: number;
  /** The middle of the hanging sleeves, in scene units below the top edge of the screen. */
  sleevesMiddle: number;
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

/**
 * Fits the camera so the full row of badges is visible. On narrow screens the badges overlap and hang
 * at different depths, newest in front, instead of shrinking until they are unreadable.
 */
export function computeLayout(width: number, height: number, badges: BadgeEntry[]): WallLayout {
  const aspect = width / Math.max(height, 1);
  const narrow = aspect < 0.9;
  const gap = narrow ? -0.8 : 0.6;
  const margin = narrow ? 0.45 : 1.6;
  const widths = badges.map((badge) => BADGE_DIMENSIONS[badge.orientation].holderWidth);
  const rows = widths.map((_, i) => rowPositions(widths.slice(0, i + 1), gap));
  const full = rows[rows.length - 1];
  const wallWidth = full[full.length - 1] + widths[widths.length - 1] / 2 - (full[0] - widths[0] / 2) + margin;
  const visibleHeight = Math.max(MIN_VISIBLE_HEIGHT, wallWidth / aspect);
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
    rows,
    depthStep: narrow ? 0.3 : 0.08,
    restY: top + ANCHOR_CLEARANCE,
    // Just high enough that parked badges and their shadows on the wall stay out of view.
    parkY: top + HANGING_LENGTH + 2,
    sleevesMiddle: (Math.min(...drops.map(([upper]) => upper)) + Math.max(...drops.map(([, lower]) => lower))) / 2,
  };
}

/** Active badges are centered as a row; parked ones wait directly above the slot they will drop into. */
export function anchorTarget(layout: WallLayout, index: number, activeCount: number): Vector3Tuple {
  const active = index < activeCount;
  const row = layout.rows[active ? activeCount - 1 : index];
  return [row[index], active ? layout.restY : layout.parkY, index * layout.depthStep];
}
