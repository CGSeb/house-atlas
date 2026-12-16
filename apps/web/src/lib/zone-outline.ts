const NUMBER = /-?\d+(?:\.\d+)?/g;

const MARGIN_SHARE = 0.15;

export function zoneViewBox(path: string): string | null {
  const numbers = (path.match(NUMBER) ?? []).map(Number);
  const xs = numbers.filter((_, index) => index % 2 === 0);
  const ys = numbers.filter((_, index) => index % 2 === 1);
  if (ys.length === 0) return null;
  const [minX, maxX] = [Math.min(...xs), Math.max(...xs)];
  const [minY, maxY] = [Math.min(...ys), Math.max(...ys)];
  const margin = Math.max(maxX - minX, maxY - minY, 1) * MARGIN_SHARE;
  return [
    minX - margin,
    minY - margin,
    maxX - minX + 2 * margin,
    maxY - minY + 2 * margin,
  ]
    .map((value) => Math.round(value))
    .join(' ');
}
