'use client';

import type { CSSProperties, ReactNode } from 'react';
import { LegendBand } from '@/components/legend-band';
import { LegendButton } from '@/components/legend-button';
import { LegendList } from '@/components/legend-list';
import {
  type DrawingLegend,
  EDGE_SHIFT,
  type LegendItem,
  type LegendPlace,
  isLegendGroup,
  legendsOf,
  pastillePosition,
  sectionsOf,
} from '@/lib/drawing-legends';
import { useLegendChoice } from '@/lib/use-legend-choice';
import { useMediaQuery } from '@/lib/use-media-query';
import { SHEET_DESKTOP } from '@/lib/use-sheet-tab';

interface Framing {
  height: number;
  art: ReactNode;
}

export interface Drawing {
  wide: Framing;
  phone: Framing;
  backdrop?: ReactNode;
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

function WideDrawing({ drawing, items, selected, onChoose }: FrameProps) {
  return (
    <div
      className="relative overflow-hidden"
      style={{ height: drawing.wide.height }}
    >
      {drawing.backdrop !== undefined && (
        <div aria-hidden className="absolute inset-0">
          {drawing.backdrop}
        </div>
      )}
      <div className="relative mx-auto h-full max-w-[1200px]">
        <div aria-hidden className="absolute inset-0">
          {drawing.wide.art}
        </div>
        <LegendLines legends={legendsOf(items)} selected={selected} />
        {items.map((item, index) =>
          isLegendGroup(item) ? (
            <h3
              key={`group-${index}`}
              className="absolute font-semibold"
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
  const { height, art } = drawing.phone;
  const legends = legendsOf(items);
  return (
    <div aria-hidden className="relative overflow-hidden" style={{ height }}>
      {art}
      {items.map((item, index) =>
        isLegendGroup(item) ? (
          <p
            key={`group-${index}`}
            className="absolute text-xs font-semibold"
            style={{
              left: percent(item.phonePlace.x),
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
  const wide = useMediaQuery(SHEET_DESKTOP);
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
