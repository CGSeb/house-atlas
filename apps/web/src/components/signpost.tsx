import {
  type DrawingPoint,
  type Placement,
  placePoint,
  placeTransform,
} from '@/lib/cross-section';

interface SignpostProps extends Placement {
  outline?: 'solid' | 'dashed';
}

const BOARD = { width: 104, height: 64, top: -132 };
const BOARD_BOTTOM = BOARD.top + BOARD.height;

export function signpostPoints(
  placement: Placement,
  frameWidth: number,
): { sign: DrawingPoint } {
  return {
    sign: placePoint(
      { x: 0, y: BOARD.top + BOARD.height / 2 },
      placement,
      frameWidth,
    ),
  };
}

function Post({ x }: { x: number }) {
  return (
    <rect
      x={x - 2}
      y={BOARD_BOTTOM}
      width={4}
      height={-BOARD_BOTTOM}
      className="fill-foreground"
    />
  );
}

export function Signpost({ outline = 'solid', ...placement }: SignpostProps) {
  const solid = outline === 'solid';
  return (
    <g data-drawing="signpost" transform={placeTransform(placement)}>
      {solid ? (
        <>
          <Post x={-32} />
          <Post x={32} />
        </>
      ) : (
        <Post x={0} />
      )}
      <rect
        data-part="sign"
        x={-BOARD.width / 2}
        y={BOARD.top}
        width={BOARD.width}
        height={BOARD.height}
        strokeWidth={4}
        strokeDasharray={solid ? undefined : '12 8'}
        className={
          solid
            ? 'fill-surface-raised stroke-foreground'
            : 'fill-none stroke-foreground'
        }
      />
      {solid && (
        <path
          d="M -34 -112 H 34 M -34 -98 H 34 M -34 -84 H 10"
          strokeWidth={4}
          className="stroke-border"
        />
      )}
    </g>
  );
}
