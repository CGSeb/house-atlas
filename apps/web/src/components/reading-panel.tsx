'use client';

import { ChevronRight, TriangleAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import {
  type CssVars,
  type ReadingMarker,
  markerVars,
} from '@/lib/reading-markers';
import { useLegendChoice } from '@/lib/use-legend-choice';
import type { Drawing } from './drawing-legends';

export interface ReadingAlert {
  title: string;
  sentence: string;
  href: string;
}

interface ReadingPanelProps {
  drawing: Drawing;
  markers: readonly ReadingMarker[];
  alerts: readonly ReadingAlert[];
  openingId?: string;
  note?: ReactNode;
}

function Alerts({ alerts }: Pick<ReadingPanelProps, 'alerts'>) {
  return (
    <div className="mx-5 pt-4 min-[960px]:col-start-2 min-[960px]:mx-8 min-[960px]:border-b-2 min-[960px]:border-foreground min-[960px]:py-6">
      <h3 className="pb-2 text-section-title font-extrabold">
        À savoir d’abord
      </h3>
      <ul>
        {alerts.map(({ title, sentence, href }) => (
          <li key={title} className="border-t border-border">
            <a
              href={href}
              className="flex items-center gap-3 py-2 leading-tight hover:underline focus-visible:outline-2 focus-visible:outline-accent"
            >
              <TriangleAlert
                aria-hidden
                className="size-5 shrink-0 text-accent"
              />
              <span className="flex-1">
                <strong className="block font-extrabold">{title}</strong>{' '}
                {sentence}
              </span>
              <ChevronRight aria-hidden className="size-5 shrink-0" />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Reading({ marker }: { marker: ReadingMarker }) {
  const { name, value, sentence, source, link } = marker;
  return (
    <div className="space-y-3">
      <p className="font-semibold text-accent">{name}</p>
      <h3 className="text-key-figure leading-tight font-extrabold">{value}</h3>
      {sentence && <p className="text-lg">{sentence}</p>}
      {source && <p className="text-sm text-muted">{source}</p>}
      {link && (
        <a
          className="inline-block py-2 font-semibold underline focus-visible:outline-2 focus-visible:outline-accent"
          href={link.href}
        >
          Ouvrir l’onglet {link.tab}
        </a>
      )}
    </div>
  );
}

export function ReadingPanel({
  drawing,
  markers,
  alerts,
  openingId,
  note,
}: ReadingPanelProps) {
  const { selected, choose, announcement } = useLegendChoice(
    markers,
    openingId,
  );
  const chosen = markers.find((marker) => marker.id === selected);
  const frameVars: CssVars = {
    '--frame-h-phone': `${drawing.phone.height}px`,
    '--frame-h-wide': `${drawing.wide.height}px`,
  };
  return (
    <div
      className={`grid grid-cols-1 bg-surface-raised min-[960px]:grid-cols-[2fr_1fr] ${alerts.length > 0 ? 'min-[960px]:grid-rows-[auto_1fr]' : ''}`}
      style={frameVars}
    >
      {alerts.length > 0 && <Alerts alerts={alerts} />}
      <div
        className={`relative min-h-[var(--frame-h-phone)] min-[960px]:min-h-[var(--frame-h-wide)] min-[960px]:col-start-1 min-[960px]:row-start-1 ${alerts.length > 0 ? 'min-[960px]:row-span-2' : ''}`}
      >
        <div aria-hidden className="absolute inset-0 overflow-hidden">
          <div className="min-[960px]:hidden">
            {drawing.phone.backdrop}
            {drawing.phone.art}
          </div>
          <div className="hidden min-[960px]:block">
            {drawing.wide.backdrop}
            {drawing.wide.art}
          </div>
        </div>
        {markers.map((marker) => {
          const pressed = marker.id === selected;
          return (
            <button
              key={marker.id}
              type="button"
              aria-pressed={pressed}
              onClick={() => choose(marker.id)}
              style={{ ...markerVars(marker), minHeight: 44 }}
              className={`absolute left-[var(--marker-left)] top-[var(--marker-top)] min-[960px]:left-[var(--marker-left-wide)] min-[960px]:top-[var(--marker-top-wide)] w-max -translate-x-1/2 cursor-pointer rounded-full border-2 border-foreground px-3 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${pressed ? 'bg-foreground text-surface-raised' : 'bg-surface-raised text-foreground'}`}
            >
              {marker.name}
            </button>
          );
        })}
      </div>
      <div className="flex min-w-0 flex-col gap-8 px-5 py-5 min-[960px]:col-start-2 min-[960px]:px-8 min-[960px]:py-6">
        {chosen && <Reading marker={chosen} />}
        {note && <p className="mt-auto border-t border-border pt-4">{note}</p>}
        <output className="sr-only">{announcement}</output>
      </div>
    </div>
  );
}
