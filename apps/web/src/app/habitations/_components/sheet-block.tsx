import type { ReactNode } from 'react';
import { Section } from '@/components/section';
import type { BlockSource } from '../_lib/sheet-sources';

interface SheetBlockProps {
  id: string;
  title: string;
  source: BlockSource;
  children: ReactNode;
}

export function SheetBlock({ id, title, source, children }: SheetBlockProps) {
  return (
    <Section
      id={id}
      title={title}
      source={{
        title: source.title,
        name: source.name,
        date: source.date,
        details: source.details.map((detail) => <p key={detail}>{detail}</p>),
      }}
    >
      <div className="text-sm">{children}</div>
    </Section>
  );
}

interface FactsProps {
  facts: [term: string, value: ReactNode][];
}

/** Terms and values of a block, in reading order. */
export function Facts({ facts }: FactsProps) {
  return (
    <dl className="grid grid-cols-1 gap-x-4 gap-y-1 sm:grid-cols-[auto_1fr]">
      {facts.map(([term, value]) => (
        <div key={term} className="contents">
          <dt className="text-muted">{term}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
