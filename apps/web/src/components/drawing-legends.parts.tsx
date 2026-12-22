'use client';

import type { CSSProperties, ReactNode } from 'react';
import { LegendButton } from '@/components/legend-button';
import { LegendList } from '@/components/legend-list';
import { columnGrid } from '@/components/drawing-columns';
import { SHEET_FRAME } from '@/lib/sheet-column';
import { FRAME_WIDTH } from '@/lib/cross-section';
import {
  type DrawingLegend,
  EDGE_SHIFT,
  frameLeft,
  type LegendItem,
  type LegendPlace,
  isLegendGroup,
  legendsOf,
  pastillePosition,
  sectionsOf,
} from '@/lib/drawing-legends';

interface FrameProps {
  drawing: { wide: Framing; phone: Framing };
  items: readonly LegendItem[];
  selected: string | undefined;
  onChoose: (id: string) => void;
}

export interface Framing {
  height: number;
  art: ReactNode;
  backdrop?: ReactNode;
}

function percent(fraction: number): string {
  return `${fraction * 100}%`;
}

export function Pastille({
  number,
  position,
  pressed,
  onPress,
}: {
  number: number;
  position: { left: string; top: string | number };
  pressed: boolean;
  onPress: () => void;
}) {
  return (
    <button
      type="button"
      tabIndex={-1}
      onClick={onPress}
      className={`absolute flex size-7 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-2 border-foreground text-sm font-extrabold ${pressed ? 'bg-foreground text-surface-raised' : 'bg-surface-raised text-foreground'}`}
      style={position}
    >
      {number}
    </button>
  );
}

function placeStyle(place: LegendPlace): CSSProperties {
  const [shiftX, shiftY] = EDGE_SHIFT[place.edge];
  return {
    left: percent(place.x),
    top: place.y,
    transform: `translate(${percent(shiftX)}, ${percent(shiftY)})`,
  };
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

function WideFrame({
  drawing,
  children,
}: {
  drawing: { wide: Framing };
  children: ReactNode;
}) {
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
        {children}
      </div>
    </div>
  );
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

export function WideDrawing({
  drawing,
  items,
  selected,
  onChoose,
}: FrameProps) {
  return (
    <WideFrame drawing={drawing}>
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
    </WideFrame>
  );
}

function PastilleOverlay({
  legends,
  height,
  selected,
  onChoose,
}: {
  legends: readonly DrawingLegend[];
  height: number;
  selected: string | undefined;
  onChoose: (id: string) => void;
}) {
  return (
    <div aria-hidden className="absolute inset-0">
      {legends.map((legend, index) =>
        legend.point === undefined ? null : (
          <Pastille
            key={legend.id}
            number={index + 1}
            position={pastillePosition(legend.point, height, FRAME_WIDTH.wide)}
            pressed={legend.id === selected}
            onPress={() => onChoose(legend.id)}
          />
        ),
      )}
    </div>
  );
}

export function NumberedDrawing({
  drawing,
  items,
  selected,
  onChoose,
}: FrameProps) {
  const legends = legendsOf(items);
  const sections = sectionsOf(items);
  return (
    <>
      <div
        className="relative overflow-hidden"
        style={{ height: drawing.wide.height }}
      >
        <FramedArt framing={drawing.wide} width={FRAME_WIDTH.wide} />
        <PastilleOverlay
          legends={legends}
          height={drawing.wide.height}
          selected={selected}
          onChoose={onChoose}
        />
      </div>
      <div
        className={`${SHEET_FRAME} grid gap-x-12 py-6 ${columnGrid(sections.length)}`}
      >
        {sections.map((section, index) => (
          <div key={index} className="min-w-0 space-y-3">
            {section.title !== undefined && (
              <h3 className="text-section-title font-extrabold">
                {section.title}
              </h3>
            )}
            <LegendList
              rows={section.rows}
              selected={selected}
              onChoose={onChoose}
            />
          </div>
        ))}
      </div>
    </>
  );
}

export function PhoneLegends({
  drawing,
  items,
  selected,
  onChoose,
}: FrameProps) {
  const { height } = drawing.phone;
  const legends = legendsOf(items);
  return (
    <>
      <div aria-hidden className="relative overflow-hidden" style={{ height }}>
        <FramedArt framing={drawing.phone} width={FRAME_WIDTH.phone} />
        {items.map((item, index) =>
          isLegendGroup(item) ? (
            <p
              key={`group-${index}`}
              className="absolute text-xs font-semibold"
              style={{
                left: frameLeft(item.phonePlace.x),
                top: item.phonePlace.y,
              }}
            >
              {item.shortTitle ?? item.title}
            </p>
          ) : (
            <Pastille
              key={item.id}
              number={legends.indexOf(item) + 1}
              position={pastillePosition(item.phonePoint, height)}
              pressed={item.id === selected}
              onPress={() => onChoose(item.id)}
            />
          ),
        )}
      </div>
      <div className={SHEET_FRAME}>
        {sectionsOf(items).map(({ title, rows }, index) => (
          <div key={`${title ?? ''}-${index}`}>
            {title !== undefined && <h3 className="sr-only">{title}</h3>}
            <LegendList rows={rows} selected={selected} onChoose={onChoose} />
          </div>
        ))}
      </div>
    </>
  );
}
