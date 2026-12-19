import {
  type DrawingPoint,
  type Placement,
  placePoint,
  placeTransform,
} from '@/lib/cross-section';

interface StopSignProps extends Placement {
  text: string;
}

const MAX_LENGTH = 5;
const PLATE = { top: -124, height: 34 };

const graphemes = new Intl.Segmenter('fr', { granularity: 'grapheme' });

function characters(text: string): string[] {
  return Array.from(graphemes.segment(text), ({ segment }) => segment);
}

export function stopSignText(text: string): string {
  return characters(text.trim()).slice(0, MAX_LENGTH).join('');
}

export function stopSignPoints(
  placement: Placement,
  frameWidth: number,
): { stop: DrawingPoint } {
  return {
    stop: placePoint(
      { x: 0, y: PLATE.top + PLATE.height / 2 },
      placement,
      frameWidth,
    ),
  };
}

export function StopSign({ text, ...placement }: StopSignProps) {
  const shown = stopSignText(text);
  const width = Math.max(34, 14 + 12 * characters(shown).length);
  return (
    <g data-drawing="stop-sign" transform={placeTransform(placement)}>
      <rect
        x={-2}
        y={PLATE.top + PLATE.height}
        width={4}
        height={-PLATE.top - PLATE.height}
        className="fill-foreground"
      />
      <rect
        data-part="stop"
        x={-width / 2}
        y={PLATE.top}
        width={width}
        height={PLATE.height}
        rx={3}
        className="fill-foreground"
      />
      {shown !== '' && (
        <text
          x={0}
          y={PLATE.top + PLATE.height / 2}
          textAnchor="middle"
          dominantBaseline="central"
          className="fill-surface-raised text-lg font-extrabold"
        >
          {shown}
        </text>
      )}
    </g>
  );
}
