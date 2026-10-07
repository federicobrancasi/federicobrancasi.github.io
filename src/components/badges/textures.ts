import * as THREE from 'three';
import { formatBadgePeriod, type BadgeEntry } from '@/content/badges';
import { PERSONAL_INFO } from '@/constants';
import type { BadgeDimensions } from './dimensions';

export const BADGE_FONTS = {
  mono: '"IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
  sans: 'Inter, system-ui, sans-serif',
};

/** Generated card faces are 1024 px on their short side, like the photographed ones. */
const CARD_PX_SHORT = 1024;
const PAPER = '#F2F2EE';

function cardCanvasSize(dimensions: BadgeDimensions) {
  const scale = CARD_PX_SHORT / Math.min(dimensions.cardWidth, dimensions.cardHeight);
  return { width: Math.round(dimensions.cardWidth * scale), height: Math.round(dimensions.cardHeight * scale) };
}

function createContext(width: number, height: number): CanvasRenderingContext2D {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('2D canvas is not supported');
  }
  return context;
}

function toTexture(context: CanvasRenderingContext2D): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(context.canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** Subtle print grain so generated cards sit next to the photographed one without looking flat. */
function addGrain(context: CanvasRenderingContext2D) {
  const tile = createContext(96, 96);
  const image = tile.createImageData(96, 96);
  for (let i = 0; i < image.data.length; i += 4) {
    const value = Math.random() * 255;
    image.data[i] = value;
    image.data[i + 1] = value;
    image.data[i + 2] = value;
    image.data[i + 3] = 255;
  }
  tile.putImageData(image, 0, 0);
  const pattern = context.createPattern(tile.canvas, 'repeat');
  if (!pattern) {
    return;
  }
  context.save();
  context.globalAlpha = 0.045;
  context.globalCompositeOperation = 'overlay';
  context.fillStyle = pattern;
  context.fillRect(0, 0, context.canvas.width, context.canvas.height);
  context.restore();
}

function drawSpecimenStamp(context: CanvasRenderingContext2D, color: string, x: number, y: number) {
  context.save();
  context.translate(x, y);
  context.rotate(-0.16);
  context.globalAlpha = 0.85;
  context.strokeStyle = color;
  context.fillStyle = color;
  context.lineWidth = 8;
  context.strokeRect(-215, -60, 430, 120);
  context.font = `600 62px ${BADGE_FONTS.mono}`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText('SPECIMEN', 0, 4);
  context.restore();
}

/** Front of a badge we don't have a photo of yet: same proportions as a real card, clearly marked. */
export function createPlaceholderFront(badge: BadgeEntry, dimensions: BadgeDimensions): THREE.CanvasTexture {
  const { width, height } = cardCanvasSize(dimensions);
  const context = createContext(width, height);
  const bandHeight = Math.round(height * 0.56);

  context.fillStyle = PAPER;
  context.fillRect(0, 0, width, height);
  context.fillStyle = badge.accent;
  context.fillRect(0, 0, width, bandHeight);

  context.fillStyle = '#FFFFFF';
  context.font = `700 104px ${BADGE_FONTS.sans}`;
  context.fillText(badge.org, 88, 190);

  const centerX = width / 2;
  const centerY = bandHeight * 0.6;
  const radius = Math.min(230, bandHeight * 0.36);
  context.save();
  context.beginPath();
  context.arc(centerX, centerY, radius, 0, Math.PI * 2);
  context.clip();
  context.fillStyle = '#DCE2E8';
  context.fillRect(centerX - radius, centerY - radius, radius * 2, radius * 2);
  context.fillStyle = '#AFB9C4';
  context.beginPath();
  context.arc(centerX, centerY - 40, 92, 0, Math.PI * 2);
  context.fill();
  context.beginPath();
  context.ellipse(centerX, centerY + 210, 190, 140, 0, 0, Math.PI * 2);
  context.fill();
  context.restore();

  context.fillStyle = '#151515';
  context.font = `600 108px ${BADGE_FONTS.sans}`;
  context.fillText(PERSONAL_INFO.firstName, 88, bandHeight + 170);
  context.fillStyle = '#4A4A47';
  context.font = `400 64px ${BADGE_FONTS.sans}`;
  context.fillText(PERSONAL_INFO.lastName, 88, bandHeight + 255);

  context.fillStyle = '#2E2E2B';
  context.font = `500 40px ${BADGE_FONTS.mono}`;
  context.fillText(badge.experience.role.toUpperCase(), 88, bandHeight + 380);
  context.fillText(formatBadgePeriod(badge.experience.period), 88, bandHeight + 440);

  drawSpecimenStamp(context, badge.accent, width * 0.64, height * 0.9);
  addGrain(context);
  return toTexture(context);
}

/**
 * Back of a badge without a back photo: a small spec sheet rather than a real credential's markings.
 * Placeholders are additionally marked as specimens.
 */
export function createSpecBack(badge: BadgeEntry, dimensions: BadgeDimensions, specimen: boolean): THREE.CanvasTexture {
  const { width, height } = cardCanvasSize(dimensions);
  const context = createContext(width, height);
  context.fillStyle = PAPER;
  context.fillRect(0, 0, width, height);

  context.fillStyle = '#1E1E1C';
  context.font = `600 40px ${BADGE_FONTS.mono}`;
  context.fillText(`${badge.code} / ${badge.title}`, 88, 230);
  context.fillRect(88, 266, width - 176, 3);

  const rows: Array<[string, string]> = [
    ['HOLDER', PERSONAL_INFO.name],
    ['ROLE', badge.experience.role.toUpperCase()],
    ['PERIOD', formatBadgePeriod(badge.experience.period)],
    ['LOCATION', badge.experience.location.toUpperCase()],
  ];
  context.font = `400 30px ${BADGE_FONTS.mono}`;
  const valueX = 88 + context.measureText('M'.repeat(11)).width;
  rows.forEach(([label, value], row) => {
    const y = 340 + row * 58;
    context.fillStyle = '#6A6964';
    context.fillText(label.padEnd(9, ' ') + ':', 88, y);
    context.fillStyle = '#1E1E1C';
    context.fillText(value, valueX, y);
  });

  context.fillStyle = '#6A6964';
  context.font = `400 24px ${BADGE_FONTS.mono}`;
  context.fillText(specimen ? 'SPECIMEN — NOT A VALID CREDENTIAL' : `${badge.org.toUpperCase()} / ${badge.city.toUpperCase()}`, 88, height - 120);
  context.fillStyle = badge.accent;
  context.fillRect(0, height - 44, width, 44);

  addGrain(context);
  return toTexture(context);
}

/** One repeating tile of the lanyard strap, with the organization name woven in. */
export function createLanyardTexture(badge: BadgeEntry): THREE.CanvasTexture {
  // 5:1 matches roughly one strap-width of length per tile, so the text isn't squashed along the strap.
  const width = 640;
  const height = 128;
  const context = createContext(width, height);
  context.fillStyle = badge.lanyard.color;
  context.fillRect(0, 0, width, height);

  context.fillStyle = 'rgba(255, 255, 255, 0.10)';
  context.fillRect(0, 12, width, 3);
  context.fillRect(0, height - 15, width, 3);

  context.fillStyle = badge.lanyard.textColor;
  context.font = `700 56px ${BADGE_FONTS.sans}`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(badge.lanyard.text, width / 2, height / 2 + 3);

  const texture = toTexture(context);
  texture.wrapS = THREE.RepeatWrapping;
  return texture;
}

/** Clear vinyl sleeve: mostly transparent, with a frosted zip strip, a rim and outlined holes. */
export function createHolderTexture(dimensions: BadgeDimensions): THREE.CanvasTexture {
  const { holderWidth, holderHeight, holderRadius, cardCenterY, cardHeight, slotY, slotWidth, slotHeight, holeX, holeRadius } = dimensions;
  const scale = 512 / Math.min(holderWidth, holderHeight);
  const width = Math.round(holderWidth * scale);
  const height = Math.round(holderHeight * scale);
  const context = createContext(width, height);
  const toX = (x: number) => (x + holderWidth / 2) * scale;
  const toY = (y: number) => (holderHeight / 2 - y) * scale;
  const radius = holderRadius * scale;

  context.fillStyle = 'rgba(255, 255, 255, 0.012)';
  context.beginPath();
  context.roundRect(0, 0, width, height, radius);
  context.fill();

  const stripBottom = toY(cardCenterY + cardHeight / 2) - 6;
  context.fillStyle = 'rgba(255, 255, 255, 0.2)';
  context.fillRect(0, 0, width, stripBottom);
  context.fillStyle = 'rgba(255, 255, 255, 0.6)';
  for (let line = 0; line < 3; line++) {
    context.fillRect(0, stripBottom - 4 - line * 8, width, 2);
  }

  context.strokeStyle = 'rgba(255, 255, 255, 0.65)';
  context.lineWidth = 5;
  context.beginPath();
  context.roundRect(2.5, 2.5, width - 5, height - 5, radius);
  context.stroke();
  context.strokeStyle = 'rgba(255, 255, 255, 0.22)';
  context.lineWidth = 2;
  context.beginPath();
  context.roundRect(12, 12, width - 24, height - 24, Math.max(radius - 10, 2));
  context.stroke();

  context.strokeStyle = 'rgba(255, 255, 255, 0.75)';
  context.lineWidth = 3;
  const slotRadius = (slotHeight / 2) * scale + 1.5;
  const slotHalf = ((slotWidth - slotHeight) / 2) * scale;
  context.beginPath();
  context.roundRect(toX(0) - slotHalf - slotRadius, toY(slotY) - slotRadius, (slotHalf + slotRadius) * 2, slotRadius * 2, slotRadius);
  context.stroke();
  for (const x of [-holeX, holeX]) {
    context.beginPath();
    context.arc(toX(x), toY(slotY), holeRadius * scale + 1.5, 0, Math.PI * 2);
    context.stroke();
  }

  return toTexture(context);
}
