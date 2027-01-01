'use client';

import { LegendBand } from '@/components/legend-band';
import {
  type Framing,
  NumberedDrawing,
  PhoneLegends,
  WideDrawing,
} from '@/components/drawing-legends.parts';
import { type LegendItem, legendsOf } from '@/lib/drawing-legends';
import { useLegendChoice } from '@/lib/use-legend-choice';
import { useMediaQuery } from '@/lib/use-media-query';

const WIDE_WINDOW = '(min-width: 960px)';

export interface Drawing {
  wide: Framing;
  phone: Framing;
}

interface DrawingLegendsProps {
  drawing: Drawing;
  items: readonly LegendItem[];
  openingId?: string;
  numbered?: boolean;
}

export function DrawingLegends({
  drawing,
  items,
  openingId,
  numbered,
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
      {wide ? (
        numbered ? (
          <NumberedDrawing {...frame} />
        ) : (
          <WideDrawing {...frame} />
        )
      ) : (
        <PhoneLegends {...frame} />
      )}
      {wide && !numbered && chosen !== undefined && (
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
