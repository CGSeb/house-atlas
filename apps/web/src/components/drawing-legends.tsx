'use client';

import type { CSSProperties, ReactNode } from 'react';
import { LegendBand } from '@/components/legend-band';
import { LegendButton } from '@/components/legend-button';
import { LegendList } from '@/components/legend-list';
import { FRAME_WIDTH } from '@/lib/cross-section';
import {
  type DrawingLegend,
  EDGE_SHIFT,
  type LegendItem,
  type LegendPlace,
  isLegendGroup,
  legendsOf,
  pastillePosition,
  phoneLeft,
  sectionsOf,
} from '@/lib/drawing-legends';
import { useLegendChoice } from '@/lib/use-legend-choice';
import { useMediaQuery } from '@/lib/use-media-query';

const WIDE_WINDOW = '(min-width: 960px)';

interface Framing {
  height: number;
  art: ReactNode;
  backdrop?: ReactNode;
}

export interface Drawing {
  wide: Framing;
  phone: Framing;
}

interface DrawingLegendsProps {
  drawing: Drawing;
  items: readonly LegendItem[];
  openingId?: string;
}

interface FrameProps {
  drawing: Drawing;
  items: readonly LegendItem[];
  selected: string | undefined;
  onChoose: (id: string) => void;
}

function percent(fraction: number): string {
  return `${fraction * 100}%`;
}

function placeStyle({ x, y, edge }: LegendPlace): CSSProperties {
  const [shiftX, shiftY] = EDGE_SHIFT[edge];
  return {
    left: percent(x),
    top: y,
    transform: `translate(${percent(shiftX)}, ${percent(shiftY)})`,
  };
}

function LegendLines({
  legends,
  selected,
}: {
  legends: readonly DrawingLegend[];
  selected: string | undefined;
}) {
  const drawn = legends
    .flatMap(({ id, place, point }) =>
      point === undefined ? [] : [{ id, place, point }],
    )
    .sort((a, b) => Number(a.id === selected) - Number(b.id === selected));
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-0 size-full overflow-visible"
    >
      {drawn.map(({ id, place, point }) => {
        const ink = id === selected ? 'var(--accent)' : 'var(--foreground)';
        const ends = {
          x1: percent(point.x),
          y1: point.y,
          x2: percent(place.x),
          y2: place.y,
        };
        return (
          <g key={id} data-legend-line={id}>
            <line {...ends} stroke="var(--surface-raised)" strokeWidth={5} />
            <line {...ends} stroke={ink} strokeWidth={2} />
            <circle
              cx={percent(point.x)}
              cy={point.y}
              r={6}
              fill={ink}
              stroke="var(--surface-raised)"
              strokeWidth={2.5}
            />
          </g>
        );
      })}
    </svg>
  );
}

function FramedArt({
  framing: { art, backdrop },
  width,
}: {
  framing: Framing;
  width: number;
}) {
  return (
    <div aria-hidden>
      {backdrop !== undefined && (
        <div className="absolute inset-0">{backdrop}</div>
      )}
      <div
        data-part="frame"
        className="absolute inset-y-0 left-1/2 -translate-x-1/2"
        style={{ width }}
      >
        {art}
      </div>
    </div>
  );
}

function WideDrawing({ drawing, items, selected, onChoose }: FrameProps) {
  return (
    <div
      className="relative overflow-hidden"
      style={{ height: drawing.wide.height }}
    >
      <FramedArt framing={drawing.wide} width={FRAME_WIDTH.wide} />
      <div
        data-part="legends"
        className="absolute inset-y-0 left-1/2 -translate-x-1/2"
        style={{ width: FRAME_WIDTH.wide }}
      >
        <LegendLines legends={legendsOf(items)} selected={selected} />
        {items.map((item, index) =>
          isLegendGroup(item) ? (
            <h3
              key={`group-${index}`}
              className="absolute leading-6 font-semibold whitespace-nowrap"
              style={{ left: percent(item.place.x), top: item.place.y }}
            >
              {item.title}
            </h3>
          ) : (
            <LegendButton
              key={item.id}
              name={item.name}
              value={item.value}
              pressed={item.id === selected}
              onPress={() => onChoose(item.id)}
              className="absolute"
              style={placeStyle(item.place)}
            />
          ),
        )}
      </div>
    </div>
  );
}

function PhoneDrawing({ drawing, items, selected, onChoose }: FrameProps) {
  const { height } = drawing.phone;
  const legends = legendsOf(items);
  return (
    <div aria-hidden className="relative overflow-hidden" style={{ height }}>
      <FramedArt framing={drawing.phone} width={FRAME_WIDTH.phone} />
      {items.map((item, index) =>
        isLegendGroup(item) ? (
          <p
            key={`group-${index}`}
            className="absolute text-xs font-semibold"
            style={{
              left: phoneLeft(item.phonePlace.x),
              top: item.phonePlace.y,
            }}
          >
            {item.shortTitle ?? item.title}
          </p>
        ) : (
          <button
            key={item.id}
            type="button"
            tabIndex={-1}
            onClick={() => onChoose(item.id)}
            className={`absolute flex size-7 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-2 border-foreground text-sm font-extrabold ${item.id === selected ? 'bg-foreground text-surface-raised' : 'bg-surface-raised text-foreground'}`}
            style={pastillePosition(item.phonePoint, height)}
          >
            {legends.indexOf(item) + 1}
          </button>
        ),
      )}
    </div>
  );
}

function PhoneLegends(props: FrameProps) {
  return (
    <>
      <PhoneDrawing {...props} />
      {sectionsOf(props.items).map(({ title, rows }, index) => (
        <div key={`${title ?? ''}-${index}`}>
          {title !== undefined && <h3 className="sr-only">{title}</h3>}
          <LegendList
            rows={rows}
            selected={props.selected}
            onChoose={props.onChoose}
          />
        </div>
      ))}
    </>
  );
}

export function DrawingLegends({
  drawing,
  items,
  openingId,
}: DrawingLegendsProps) {
  const wide = useMediaQuery(WIDE_WINDOW);
  const legends = legendsOf(items);
  const { selected, choose, announcement } = useLegendChoice(
    legends,
    openingId,
  );
  const chosen = legends.find(({ id }) => id === selected);
  const frame = { drawing, items, selected, onChoose: choose };
  return (
    <div className="w-full">
      {wide ? <WideDrawing {...frame} /> : <PhoneLegends {...frame} />}
      {wide && chosen !== undefined && (
        <LegendBand
          name={chosen.longName ?? chosen.name}
          value={chosen.value}
          explanation={chosen.explanation}
        />
      )}
      <output className="sr-only">{announcement}</output>
    </div>
  );
}
