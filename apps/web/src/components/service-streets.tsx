'use client';

import {
  bands,
  categories,
  nearestFirst,
  streetRows,
  type Cable,
  type Category,
  type Notes,
  type Service,
} from '@/lib/service-streets';
import { useLegendChoice } from '@/lib/use-legend-choice';
import { useMediaQuery } from '@/lib/use-media-query';
import { SHEET_FRAME } from '@/lib/sheet-column';
import { LegendButton } from './legend-button';
import { LegendList } from './legend-list';
import { ServicesDetailPanel } from './services-detail-panel';
import { Building } from './service-streets.buildings';

interface Props {
  services: readonly Service[];
  cable: Cable;
  notes?: Notes;
}
type Choice = ReturnType<typeof useLegendChoice>;
const order: Category[] = ['transport', 'education', 'health', 'shops'];
const columns = {
  gridTemplateColumns: [
    '9.5rem',
    ...bands.map((band) => `minmax(0, ${band.width * 100}fr)`),
  ].join(' '),
};
const tone = (category: Category) => 'var(--tone-' + category + ')';
function Stop({ service, choice }: { service: Service; choice: Choice }) {
  return (
    <div className="relative flex min-w-0 flex-1 flex-col items-center">
      <svg
        aria-hidden
        width="96"
        height="90"
        viewBox="0 0 96 90"
        className="max-w-full fill-surface-raised stroke-foreground"
        strokeWidth="3"
        strokeLinejoin="round"
      >
        <Building service={service} />
      </svg>
      <LegendButton
        name={service.name}
        value={service.value}
        pressed={choice.selected === service.id}
        onPress={() => choice.choose(service.id)}
        style={{ maxWidth: 'min(100%, 250px)' }}
        className="mt-1.5 text-center"
      />
    </div>
  );
}

function Phrases({ lines }: { lines: readonly string[] }) {
  return lines.map((line) => (
    <p key={line} className="py-1 text-sm text-muted">
      {line}
    </p>
  ));
}

function Street({
  category,
  services,
  choice,
  notes,
}: {
  category: Category;
  services: readonly Service[];
  choice: Choice;
  notes: readonly string[];
}) {
  const rows = streetRows(services, useMediaQuery('(min-width: 1200px)'));
  const color = tone(category);
  return (
    <fieldset className="min-w-0" aria-label={categories[category]}>
      <div className="grid" style={{ ...columns, color }}>
        <div
          className="my-auto px-4 text-lg font-extrabold"
          style={{ gridRow: 'span ' + rows.length }}
        >
          {categories[category]}
        </div>
        {bands.map((band, index) =>
          rows.map((row, i) => {
            const items = row[index]?.items ?? [];
            return (
              <div
                key={band.label + i}
                className={
                  'relative flex min-h-[160px] justify-center gap-1 px-1 pb-1 ' +
                  band.sky
                }
                style={{ gridColumn: index + 2, gridRow: i + 1 }}
              >
                <div
                  aria-hidden
                  className="absolute inset-x-0 top-[90px] bottom-0 border-t-[6px] border-current bg-surface-raised/55"
                />
                {items.map((service) => (
                  <Stop key={service.id} service={service} choice={choice} />
                ))}
              </div>
            );
          }),
        )}
      </div>
      <Phrases lines={notes} />
    </fieldset>
  );
}

function Underground({ cable, choice }: { cable: Cable; choice: Choice }) {
  return (
    <div className="relative border-t-[14px] border-grass bg-soil-top py-4">
      <div
        aria-hidden
        className="absolute inset-x-0 top-1/2 -translate-y-1/2 bg-foreground py-1"
      >
        <div
          className={
            'border-t-4 border-insulation ' +
            (cable.dashed ? 'border-dashed' : 'border-solid')
          }
        />
      </div>
      <div>
        <LegendButton
          {...cable}
          className="relative"
          pressed={choice.selected === cable.id}
          onPress={() => choice.choose(cable.id)}
        />
      </div>
    </div>
  );
}

function Streets({
  services,
  notes,
  choice,
}: {
  services: readonly Service[];
  notes: Notes;
  choice: Choice;
}) {
  if (!services.length && !order.some((category) => notes[category]?.length))
    return null;
  return (
    <div className="mx-auto max-w-[1200px]">
      <div
        aria-hidden
        className="grid text-center font-semibold"
        style={columns}
      >
        <div />
        {bands.map((band) => (
          <div key={band.label} className={'py-2 ' + band.sky}>
            {band.label}
          </div>
        ))}
      </div>
      {order.map((category) => (
        <Street
          key={category}
          category={category}
          services={services.filter((item) => item.category === category)}
          notes={notes[category] ?? []}
          choice={choice}
        />
      ))}
    </div>
  );
}

export function ServiceStreets({ services, cable, notes = {} }: Props) {
  const wide = useMediaQuery('(min-width: 960px)');
  const sorted = nearestFirst(services);
  const rows = sorted.map((service) => ({
    ...service,
    name: service.longName,
    category: categories[service.category],
    color: tone(service.category),
  }));
  const choice = useLegendChoice([...rows, cable], undefined, true);
  const selected = rows.find((row) => row.id === choice.selected) ?? cable;
  return (
    <div className="bg-surface-raised">
      {wide ? (
        <div
          className={`${SHEET_FRAME} grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)]`}
        >
          <div className="min-w-0">
            <Streets services={sorted} notes={notes} choice={choice} />
            <Underground cable={cable} choice={choice} />
          </div>
          <ServicesDetailPanel
            key={selected.id}
            name={selected.name}
            value={selected.value}
            explanation={selected.explanation}
          />
        </div>
      ) : (
        <>
          <div className={SHEET_FRAME}>
            <LegendList
              rows={[cable, ...rows]}
              selected={choice.selected}
              onChoose={choice.choose}
            />
          </div>
          <div className={SHEET_FRAME}>
            <Phrases
              lines={order.flatMap((category) => notes[category] ?? [])}
            />
          </div>
        </>
      )}
      <output className="sr-only">{choice.announcement}</output>
    </div>
  );
}
