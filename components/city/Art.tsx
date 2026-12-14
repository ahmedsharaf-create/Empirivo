/** Original isometric SVG artwork for the city. Pure presentational components. */
import { box, flat, iso, poly } from "./iso";

function Stripes({ x, y, w, d, v, n, a, b }: { x: number; y: number; w: number; d: number; v: number; n: number; a: string; b: string }) {
  // Awning sticking out of the left (front) face: from the wall at height v to 0.45 tiles out, 7px lower.
  const seg = w / n;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <polygon
          key={i}
          points={poly([
            [x + i * seg, y + d, v],
            [x + (i + 1) * seg, y + d, v],
            [x + (i + 1) * seg, y + d + 0.45, v - 8],
            [x + i * seg, y + d + 0.45, v - 8],
          ])}
          fill={i % 2 ? b : a}
        />
      ))}
      <polygon
        points={poly([
          [x, y + d + 0.45, v - 8],
          [x + w, y + d + 0.45, v - 8],
          [x + w, y + d + 0.45, v - 11],
          [x, y + d + 0.45, v - 11],
        ])}
        fill={a}
        opacity={0.85}
      />
    </g>
  );
}

export function CoffeeShopArt() {
  const x = 6.3,
    y = 6.3,
    w = 2.8,
    d = 2.8;
  const walls = box(x, y, w, d, 36);
  const roof = box(x - 0.12, y - 0.12, w + 0.24, d + 0.24, 7, 36);
  const [sx, sy] = iso(x + w / 2, y + d / 2, 60);
  return (
    <g>
      {/* Shadow */}
      <polygon points={flat(x + 0.2, y + 0.2, w + 0.5, d + 0.5)} fill="#152b35" opacity={0.12} />
      <polygon points={walls.left} fill="#f8e7cf" />
      <polygon points={walls.right} fill="#e8cfab" />
      {/* Windows & door, left face */}
      <polygon points={walls.L(0.2, 0.95, 7, 22)} fill="#bfe4f0" />
      <polygon points={walls.L(0.25, 0.55, 15, 21)} fill="#ffffff" opacity={0.5} />
      <polygon points={walls.L(1.1, 1.7, 0, 22)} fill="#24434f" />
      <circle cx={iso(x + 1.6, y + d, 11)[0]} cy={iso(x + 1.6, y + d, 11)[1]} r={1.6} fill="#e8b65c" />
      <polygon points={walls.L(1.85, 2.6, 7, 22)} fill="#bfe4f0" />
      {/* Right face windows */}
      <polygon points={walls.R(0.3, 1.2, 9, 24)} fill="#a9d6e5" />
      <polygon points={walls.R(1.6, 2.5, 9, 24)} fill="#a9d6e5" />
      <Stripes x={x} y={y} w={w} d={d} v={31} n={7} a="#70d6a9" b="#ffffff" />
      {/* Roof */}
      <polygon points={roof.left} fill="#152b35" />
      <polygon points={roof.right} fill="#0f2129" />
      <polygon points={roof.top} fill="#24434f" />
      <polygon points={flat(x + 0.4, y + 0.4, w - 0.8, d - 0.8, 43)} fill="#2d5262" />
      {/* Cup sign */}
      <line x1={sx} y1={sy + 18} x2={sx} y2={sy + 8} stroke="#152b35" strokeWidth={3} />
      <circle cx={sx} cy={sy} r={13} fill="#e8b65c" stroke="#152b35" strokeWidth={2.5} />
      <path d={`M${sx - 6} ${sy - 3} h10 v5 a5 5 0 0 1 -10 0 z M${sx + 4} ${sy - 1} a3 3 0 0 1 0 5`} fill="#fffdf8" stroke="#152b35" strokeWidth={1.6} />
      <g className="animate-bob">
        <path d={`M${sx - 3} ${sy - 7} q-2 -4 0 -7 M${sx + 1} ${sy - 7} q-2 -4 0 -7`} stroke="#fffdf8" strokeWidth={1.6} fill="none" strokeLinecap="round" />
      </g>
      {/* Café tables out front */}
      {[0.6, 1.9].map((u) => {
        const [tx, ty] = iso(x + u + 0.3, y + d + 0.85);
        return (
          <g key={u}>
            <ellipse cx={tx} cy={ty} rx={8} ry={4} fill="#152b35" opacity={0.15} />
            <line x1={tx} y1={ty} x2={tx} y2={ty - 8} stroke="#24434f" strokeWidth={2} />
            <ellipse cx={tx} cy={ty - 8} rx={8} ry={4} fill="#fffdf8" stroke="#24434f" strokeWidth={1.2} />
            <circle cx={tx - 1} cy={ty - 10} r={1.8} fill="#e8b65c" />
          </g>
        );
      })}
    </g>
  );
}

export function SupermarketArt() {
  const x = 6.1,
    y = 0.8,
    w = 3.5,
    d = 3.0;
  const walls = box(x, y, w, d, 34);
  const parapet = box(x, y, w, d, 4, 34);
  return (
    <g>
      <polygon points={flat(x + 0.2, y + 0.2, w + 0.5, d + 0.5)} fill="#152b35" opacity={0.12} />
      <polygon points={walls.left} fill="#eef6f8" />
      <polygon points={walls.right} fill="#cfe2e9" />
      {/* Big shop windows */}
      <polygon points={walls.L(0.2, 1.35, 3, 19)} fill="#9fd2e3" />
      <polygon points={walls.L(1.5, 2.1, 0, 19)} fill="#24434f" />
      <polygon points={walls.L(1.55, 2.05, 0, 18)} fill="#7cc2d8" opacity={0.6} />
      <polygon points={walls.L(2.25, 3.3, 3, 19)} fill="#9fd2e3" />
      <polygon points={walls.L(0.3, 0.8, 12, 18)} fill="#ffffff" opacity={0.5} />
      {/* Sign band */}
      <polygon points={walls.L(0, w, 23, 32)} fill="#70d6a9" />
      <polygon points={walls.L(0.15, w - 0.15, 26, 29)} fill="#ffffff" opacity={0.9} />
      <polygon points={walls.R(0, d, 23, 32)} fill="#3fae80" />
      <polygon points={walls.R(0.3, 1.3, 5, 18)} fill="#9fd2e3" />
      <polygon points={walls.R(1.7, 2.7, 5, 18)} fill="#9fd2e3" />
      {/* Roof */}
      <polygon points={parapet.left} fill="#b5ced8" />
      <polygon points={parapet.right} fill="#9dbcc8" />
      <polygon points={parapet.top} fill="#d9e8ee" />
      <polygon points={flat(x + 0.2, y + 0.2, w - 0.4, d - 0.4, 38)} fill="#8fb3c1" />
      {/* Rooftop AC units */}
      {[
        [x + 0.7, y + 0.6],
        [x + 2.0, y + 1.2],
      ].map(([ax, ay], i) => {
        const b = box(ax, ay, 0.7, 0.6, 7, 38);
        return (
          <g key={i}>
            <polygon points={b.left} fill="#c9d6db" />
            <polygon points={b.right} fill="#aebfc6" />
            <polygon points={b.top} fill="#e6eef1" />
          </g>
        );
      })}
      {/* Shopping cart icon on the sign */}
      {(() => {
        const [cx, cy] = iso(x + w / 2, y + d, 27.5);
        return (
          <g transform={`translate(${cx - 6} ${cy - 5}) skewY(26.565)`}>
            <path d="M0 1h2l2 6h7l1.5-4H3" stroke="#152b35" strokeWidth={1.4} fill="none" strokeLinejoin="round" />
          </g>
        );
      })()}
    </g>
  );
}

export function RestaurantArt() {
  const x = 0.8,
    y = 6.1,
    w = 3.0,
    d = 3.3;
  const walls = box(x, y, w, d, 40);
  const roof = box(x - 0.1, y - 0.1, w + 0.2, d + 0.2, 6, 40);
  const chimney = box(x + 0.4, y + 0.5, 0.5, 0.5, 18, 46);
  return (
    <g>
      <polygon points={flat(x + 0.2, y + 0.2, w + 0.5, d + 0.5)} fill="#152b35" opacity={0.12} />
      <polygon points={walls.left} fill="#f4b9a1" />
      <polygon points={walls.right} fill="#df9b80" />
      {/* Warm glowing windows */}
      <polygon points={walls.L(0.25, 0.95, 8, 24)} fill="#ffe2a0" />
      <polygon points={walls.L(1.25, 1.85, 0, 24)} fill="#7a3b2e" />
      <polygon points={walls.L(2.1, 2.8, 8, 24)} fill="#ffe2a0" />
      <polygon points={walls.R(0.4, 1.3, 10, 26)} fill="#f8cf83" />
      <polygon points={walls.R(1.9, 2.8, 10, 26)} fill="#f8cf83" />
      <Stripes x={x} y={y} w={w} d={d} v={33} n={8} a="#ef7e63" b="#fffdf8" />
      <polygon points={roof.left} fill="#7a3b2e" />
      <polygon points={roof.right} fill="#5f2d23" />
      <polygon points={roof.top} fill="#a65443" />
      <polygon points={chimney.left} fill="#8c4a3a" />
      <polygon points={chimney.right} fill="#6e392d" />
      <polygon points={chimney.top} fill="#3a1f19" />
      {/* Rooftop terrace umbrellas */}
      {[
        [x + 1.7, y + 1.0],
        [x + 2.3, y + 2.3],
        [x + 1.1, y + 2.4],
      ].map(([ux, uy], i) => {
        const [px, py] = iso(ux, uy, 46);
        return (
          <g key={i}>
            <line x1={px} y1={py} x2={px} y2={py - 12} stroke="#3a1f19" strokeWidth={1.5} />
            <path d={`M${px - 10} ${py - 10} Q${px} ${py - 22} ${px + 10} ${py - 10} Z`} fill={i % 2 ? "#e8b65c" : "#70d6a9"} />
          </g>
        );
      })}
    </g>
  );
}

export function Tree({ x, y, kind = "round", scale = 1 }: { x: number; y: number; kind?: "round" | "pine"; scale?: number }) {
  const [tx, ty] = iso(x, y);
  const s = scale;
  return (
    <g>
      <ellipse cx={tx} cy={ty} rx={9 * s} ry={4.5 * s} fill="#152b35" opacity={0.13} />
      <rect x={tx - 1.8 * s} y={ty - 10 * s} width={3.6 * s} height={10 * s} rx={1} fill="#8a5a3c" />
      {kind === "round" ? (
        <>
          <circle cx={tx} cy={ty - 19 * s} r={11 * s} fill="#3fae80" />
          <circle cx={tx - 3 * s} cy={ty - 22 * s} r={6 * s} fill="#70d6a9" />
        </>
      ) : (
        <>
          <polygon points={`${tx},${ty - 38 * s} ${tx - 11 * s},${ty - 8 * s} ${tx + 11 * s},${ty - 8 * s}`} fill="#2f9a6d" />
          <polygon points={`${tx},${ty - 38 * s} ${tx - 11 * s},${ty - 8 * s} ${tx},${ty - 8 * s}`} fill="#3fae80" />
        </>
      )}
    </g>
  );
}

export function Lamp({ x, y }: { x: number; y: number }) {
  const [lx, ly] = iso(x, y);
  return (
    <g>
      <line x1={lx} y1={ly} x2={lx} y2={ly - 22} stroke="#24434f" strokeWidth={2} />
      <circle cx={lx} cy={ly - 23} r={3.2} fill="#e8b65c" />
      <circle cx={lx} cy={ly - 23} r={7} fill="#e8b65c" opacity={0.18} />
    </g>
  );
}

export function Fountain({ x, y }: { x: number; y: number }) {
  const [fx, fy] = iso(x, y);
  return (
    <g>
      <ellipse cx={fx} cy={fy + 2} rx={36} ry={18} fill="#d9d3c3" />
      <ellipse cx={fx} cy={fy} rx={32} ry={16} fill="#8fd3e8" />
      <ellipse cx={fx - 6} cy={fy - 3} rx={14} ry={5} fill="#ffffff" opacity={0.45} />
      <rect x={fx - 3} y={fy - 16} width={6} height={16} rx={2} fill="#d9d3c3" />
      <g className="animate-bob">
        <path d={`M${fx} ${fy - 16} q-8 -10 -14 4 M${fx} ${fy - 16} q8 -10 14 4`} stroke="#bfe4f0" strokeWidth={2.4} fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
}

export function Bench({ x, y }: { x: number; y: number }) {
  const b = box(x, y, 0.7, 0.22, 5);
  return (
    <g>
      <polygon points={b.left} fill="#8a5a3c" />
      <polygon points={b.right} fill="#6d4630" />
      <polygon points={b.top} fill="#b07a52" />
    </g>
  );
}

/** Small car that drives along a straight road segment and fades in/out at the ends. */
export function Car({
  from,
  to,
  dir,
  color,
  dur,
  delay,
}: {
  from: [number, number];
  to: [number, number];
  dir: "x" | "y";
  color: string;
  dur: number;
  delay: number;
}) {
  const [x1, y1] = iso(from[0], from[1]);
  const [x2, y2] = iso(to[0], to[1]);
  const body = dir === "x" ? box(-0.32, -0.18, 0.64, 0.36, 7) : box(-0.18, -0.32, 0.36, 0.64, 7);
  const cabin = dir === "x" ? box(-0.15, -0.15, 0.32, 0.3, 5, 7) : box(-0.15, -0.15, 0.3, 0.32, 5, 7);
  return (
    <g className="city-car" opacity={0}>
      <animateMotion path={`M${x1} ${y1} L${x2} ${y2}`} dur={`${dur}s`} begin={`${delay}s`} repeatCount="indefinite" />
      <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.88;1" dur={`${dur}s`} begin={`${delay}s`} repeatCount="indefinite" />
      <polygon points={body.left} fill={color} />
      <polygon points={body.right} fill={color} opacity={0.78} />
      <polygon points={body.top} fill={color} />
      <polygon points={cabin.left} fill="#bfe4f0" />
      <polygon points={cabin.right} fill="#a9d6e5" />
      <polygon points={cabin.top} fill="#fffdf8" />
    </g>
  );
}
