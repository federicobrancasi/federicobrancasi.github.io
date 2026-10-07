import * as THREE from 'three';

/** Adds a rounded rectangle centered on (0, centerY) to a shape or hole path. */
export function roundedRect(path: THREE.Path, width: number, height: number, radius: number, centerY = 0) {
  const x = -width / 2;
  const y = centerY - height / 2;
  path.moveTo(x + radius, y);
  path.lineTo(x + width - radius, y);
  path.absarc(x + width - radius, y + radius, radius, -Math.PI / 2, 0, false);
  path.lineTo(x + width, y + height - radius);
  path.absarc(x + width - radius, y + height - radius, radius, 0, Math.PI / 2, false);
  path.lineTo(x + radius, y + height);
  path.absarc(x + radius, y + height - radius, radius, Math.PI / 2, Math.PI, false);
  path.lineTo(x, y + radius);
  path.absarc(x + radius, y + radius, radius, Math.PI, Math.PI * 1.5, false);
}

/** ShapeGeometry UVs are in shape units; textures need 0..1 across the bounding box. */
export function normalizeUVs(geometry: THREE.BufferGeometry, width: number, height: number, centerY = 0) {
  const position = geometry.getAttribute('position');
  const uv = geometry.getAttribute('uv');
  for (let i = 0; i < position.count; i++) {
    uv.setXY(i, position.getX(i) / width + 0.5, (position.getY(i) - centerY) / height + 0.5);
  }
  uv.needsUpdate = true;
}
