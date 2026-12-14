/**
 * Isometric projection helpers for the SVG city.
 * Grid coordinates (x, y) lie on the ground; z is height in screen pixels.
 *   screenX = (x − y) × TILE_W/2
 *   screenY = (x + y) × TILE_H/2 − z
 */
export const TILE_W = 64;
export const TILE_H = 32;

/** The SVG viewBox of the city (min-x, min-y, width, height). */
export const VIEW = { x: -300, y: -40, w: 600, h: 390 };

export type P3 = [number, number, number?];

export function iso(x: number, y: number, z = 0): [number, number] {
  return [(x - y) * (TILE_W / 2), (x + y) * (TILE_H / 2) - z];
}

export function poly(points: P3[]): string {
  return points
    .map(([x, y, z]) => iso(x, y, z ?? 0))
    .map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`)
    .join(" ");
}

/** Screen position of a grid point as a percentage of the city viewBox (for HTML overlays). */
export function isoPercent(x: number, y: number, z = 0): { left: number; top: number } {
  const [sx, sy] = iso(x, y, z);
  return { left: ((sx - VIEW.x) / VIEW.w) * 100, top: ((sy - VIEW.y) / VIEW.h) * 100 };
}

/**
 * An isometric box. Visible faces: top, left (facing +y, lower-left) and right (facing +x, lower-right).
 * `L` and `R` draw rectangles on the left/right face in face-local coordinates
 * (u = distance along the face, v = height above the box base).
 */
export function box(x: number, y: number, w: number, d: number, h: number, z0 = 0) {
  const zt = z0 + h;
  return {
    top: poly([
      [x, y, zt],
      [x + w, y, zt],
      [x + w, y + d, zt],
      [x, y + d, zt],
    ]),
    left: poly([
      [x, y + d, z0],
      [x + w, y + d, z0],
      [x + w, y + d, zt],
      [x, y + d, zt],
    ]),
    right: poly([
      [x + w, y, z0],
      [x + w, y + d, z0],
      [x + w, y + d, zt],
      [x + w, y, zt],
    ]),
    L: (u0: number, u1: number, v0: number, v1: number) =>
      poly([
        [x + u0, y + d, z0 + v0],
        [x + u1, y + d, z0 + v0],
        [x + u1, y + d, z0 + v1],
        [x + u0, y + d, z0 + v1],
      ]),
    R: (u0: number, u1: number, v0: number, v1: number) =>
      poly([
        [x + w, y + u0, z0 + v0],
        [x + w, y + u1, z0 + v0],
        [x + w, y + u1, z0 + v1],
        [x + w, y + u0, z0 + v1],
      ]),
  };
}

/** Flat quad on the ground. */
export function flat(x: number, y: number, w: number, d: number, z = 0): string {
  return poly([
    [x, y, z],
    [x + w, y, z],
    [x + w, y + d, z],
    [x, y + d, z],
  ]);
}
