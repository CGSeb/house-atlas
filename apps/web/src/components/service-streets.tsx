'use client';

import {
  bands,
  categories,
  nearestFirst,
  streetRows,
  type Caption,
  type Category,
  type Service,
} from '@/lib/service-streets';
import { useLegendChoice } from '@/lib/use-legend-choice';
import { useMediaQuery } from '@/lib/use-media-query';
import { LegendBand } from './legend-band';
import { LegendButton } from './legend-button';
import { LegendList } from './legend-list';
import { StopSign } from './stop-sign';

type Notes = Partial<Record<Category, readonly string[]>>;
type Cable = Caption & { dashed: boolean };
interface Props {
  services: readonly Service[];
  cable: Cable;
  notes?: Notes;
}
type Choice = ReturnType<typeof useLegendChoice>;
const order: Category[] = ['transport', 'education', 'health', 'shops'];
const columns = {
  gridTemplateColumns: [
    bands[0].start * 100 + '%',
    ...bands.map((band) => band.width * 100 + '%'),
  ].join(' '),
};
const tone = (category: Category) => 'var(--tone-' + category + ')';
function Building({ service }: { service: Service }) {
  switch (service.kind) {
    case 'stop':
      return (
        <g stroke="none">
          <StopSign x={48} y={90} scale={0.69} text={service.lines[0] ?? ''} />
        </g>
      );
    case 'station':
      return (
        <>
          <path d="M10 44H86V90H10Z" fill="currentColor" stroke="none" />
          <path d="M6 44H90" strokeWidth="6" />
          <text
            x="48"
            y="77"
            textAnchor="middle"
            stroke="none"
            className="fill-surface-raised text-xl font-extrabold"
          >
            {service.lines[0]}
          </text>
        </>
      );
    case 'rail':
      return (
        <>
          <path d="M28 44V18H68V44" fill="currentColor" />
          <circle cx="48" cy="31" r="8" />
          <path d="M4 44H92V90H4Z" />
          <path d="M40 90V63H56V90" className="fill-foreground" />
        </>
      );
    case 'school':
    case 'health':
    case 'shop':
      return <Facade service={service} />;
  }
}
function Facade({ service }: { service: Service }) {
  return (
    <>
      <path d="M16 90V40H80V90Z" />
      <path d="M40 90V66H56V90" className="fill-foreground" />
      {service.kind !== 'shop' && (
        <path
          d="M22 50h12v13H22ZM62 50h12v13H62Z"
          fill="currentColor"
          stroke="none"
        />
      )}
      {service.kind === 'school' && (
        <path d="M8 40L48 12L88 40Z" fill="currentColor" />
      )}
      {service.kind === 'health' && (
        <>
          <rect
            x="32"
            y="8"
            width="32"
            height="32"
            fill="currentColor"
            stroke="none"
          />
          <path
            d="M48 14V34M38 24H58"
            strokeWidth="5"
            className="stroke-surface-raised"
          />
        </>
      )}
      {service.kind === 'shop' &&
        [12, 30, 48, 66].map((x) => (
          <path
            key={x}
            d={'M' + x + ' 34h18v14q-9 12 -18 0Z'}
            fill={x % 4 === 0 ? 'currentColor' : 'var(--surface-raised)'}
            strokeWidth="2"
          />
        ))}
    </>
  );
}

function Stop({ service, choice }: { service: Service; choice: Choice }) {
  return (
    <div className="relative flex min-w-0 flex-1 flex-col items-center">
      <svg
        aria-hidden
        width="96"
        height="90"
        viewBox="0 0 96 90"
        className="fill-surface-raised stroke-foreground"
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
    <p key={line} className="px-5 py-1 text-sm text-muted">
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
      <div className="mx-auto max-w-[1200px] px-8">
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
  const choice = useLegendChoice([...rows, cable]);
  const selected = rows.find((row) => row.id === choice.selected) ?? cable;
  return (
    <div className="bg-surface-raised">
      {wide ? (
        <>
          <Streets services={sorted} notes={notes} choice={choice} />
          <Underground cable={cable} choice={choice} />
          <LegendBand {...selected} />
        </>
      ) : (
        <>
          <LegendList
            rows={[cable, ...rows]}
            selected={choice.selected}
            onChoose={choice.choose}
          />
          <Phrases lines={order.flatMap((category) => notes[category] ?? [])} />
        </>
      )}
      <output className="sr-only">{choice.announcement}</output>
    </div>
  );
}
