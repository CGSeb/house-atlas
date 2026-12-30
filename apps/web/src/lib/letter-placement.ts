export interface Point {
  x: number;
  y: number;
}

export interface Viewport {
  width: number;
  height: number;
}

interface Segment {
  ax: number;
  ay: number;
  bx: number;
  by: number;
}

const EPSILON = 1e-9;
const MAX_CELLS = 250_000;

function edgeKey(ax: number, ay: number, bx: number, by: number): string {
  return `${ax},${ay}>${bx},${by}`;
}

function pairsOf(ring: Point[]): [Point, Point][] {
  const pairs: [Point, Point][] = [];
  for (let index = 0; index < ring.length; index += 1) {
    const from = ring[index];
    const to = ring[(index + 1) % ring.length];
    if (from === undefined || to === undefined) continue;
    pairs.push([from, to]);
  }
  return pairs;
}

function boundaryEdges(rings: Point[][]): Segment[] {
  const counts = new Map<string, number>();
  for (const ring of rings)
    for (const [from, to] of pairsOf(ring))
      counts.set(
        edgeKey(from.x, from.y, to.x, to.y),
        (counts.get(edgeKey(from.x, from.y, to.x, to.y)) ?? 0) + 1,
      );
  const edges: Segment[] = [];
  for (const ring of rings)
    for (const [from, to] of pairsOf(ring)) {
      const forward = counts.get(edgeKey(from.x, from.y, to.x, to.y)) ?? 0;
      const backward = counts.get(edgeKey(to.x, to.y, from.x, from.y)) ?? 0;
      if (forward === backward && forward > 0) continue;
      edges.push({ ax: from.x, ay: from.y, bx: to.x, by: to.y });
    }
  return edges;
}

function viewportEdges(viewport: Viewport): Segment[] {
  const { width, height } = viewport;
  return [
    { ax: 0, ay: 0, bx: width, by: 0 },
    { ax: width, ay: 0, bx: width, by: height },
    { ax: width, ay: height, bx: 0, by: height },
    { ax: 0, ay: height, bx: 0, by: 0 },
  ];
}

function crossingsOf(point: Point, ring: Point[]): number {
  let crossings = 0;
  for (const [from, to] of pairsOf(ring))
    if (from.y > point.y !== to.y > point.y) {
      const crossing =
        from.x + ((point.y - from.y) * (to.x - from.x)) / (to.y - from.y);
      if (crossing > point.x) crossings += 1;
    }
  return crossings;
}

function insideRings(point: Point, rings: Point[][]): boolean {
  return (
    rings.reduce((total, ring) => total + crossingsOf(point, ring), 0) % 2 === 1
  );
}

function clearance(point: Point, segments: Segment[]): number {
  let nearest = Number.POSITIVE_INFINITY;
  for (const segment of segments)
    nearest = Math.min(nearest, distanceToSegment(point, segment));
  return nearest;
}

function distanceToSegment(point: Point, segment: Segment): number {
  const dx = segment.bx - segment.ax;
  const dy = segment.by - segment.ay;
  const parameters = [0, 1];
  if (dx !== 0) parameters.push((point.x - segment.ax) / dx);
  if (dy !== 0) parameters.push((point.y - segment.ay) / dy);
  if (dx !== 0 || dy !== 0) {
    const balance = (point.x - segment.ax) * dy - (point.y - segment.ay) * dx;
    const spread = (point.x - segment.ax) * dy + (point.y - segment.ay) * dx;
    parameters.push(
      balance / (balance - spread),
      -balance / (balance + spread),
    );
  }
  let nearest = Number.POSITIVE_INFINITY;
  for (const parameter of parameters) {
    const t = Math.min(1, Math.max(0, parameter));
    const x = segment.ax + dx * t;
    const y = segment.ay + dy * t;
    nearest = Math.min(
      nearest,
      Math.max(Math.abs(point.x - x), Math.abs(point.y - y)),
    );
  }
  return nearest;
}

export function letterPlacement(
  rings: Point[][],
  viewport: Viewport,
  minSide: number,
): Point | null {
  if (rings.length === 0 || viewport.width <= 0 || viewport.height <= 0)
    return null;
  const segments = [...boundaryEdges(rings), ...viewportEdges(viewport)];
  const bounds = boundsOf(rings, viewport);
  if (bounds === null) return null;
  const cells = (bounds.right - bounds.left) * (bounds.bottom - bounds.top);
  const step = cells > MAX_CELLS ? 2 : 1;
  let best: Point | null = null;
  let bestClearance = 0;
  for (let x = bounds.left; x <= bounds.right + EPSILON; x += step)
    for (let y = bounds.top; y <= bounds.bottom + EPSILON; y += step) {
      const point = { x, y };
      if (!insideRings(point, rings)) continue;
      const room = clearance(point, segments);
      if (room > bestClearance + EPSILON) {
        bestClearance = room;
        best = point;
      }
    }
  if (best === null || 2 * bestClearance < minSide - EPSILON) return null;
  return best;
}

function boundsOf(
  rings: Point[][],
  viewport: Viewport,
): { left: number; top: number; right: number; bottom: number } | null {
  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;
  for (const ring of rings)
    for (const point of ring) {
      minX = Math.min(minX, point.x);
      minY = Math.min(minY, point.y);
      maxX = Math.max(maxX, point.x);
      maxY = Math.max(maxY, point.y);
    }
  const left = Math.max(0, minX);
  const top = Math.max(0, minY);
  const right = Math.min(viewport.width, maxX);
  const bottom = Math.min(viewport.height, maxY);
  if (left > right || top > bottom) return null;
  return { left, top, right, bottom };
}
