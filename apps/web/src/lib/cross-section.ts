export const FRAME_WIDTH = { wide: 1200, phone: 390 } as const;

export interface DrawingPoint {
  x: number;
  y: number;
}

export interface Placement {
  x: number;
  y: number;
  scale?: number;
}

export function placeTransform({ x, y, scale = 1 }: Placement): string {
  return `translate(${x} ${y}) scale(${scale})`;
}

export function placePoint(
  local: DrawingPoint,
  placement: Placement,
  frameWidth: number,
): DrawingPoint {
  const scale = placement.scale ?? 1;
  return {
    x: (placement.x + local.x * scale) / frameWidth,
    y: placement.y + local.y * scale,
  };
}
