import type { ReactNode } from 'react';

interface SheetBlockProps {
  id: string;
  title: string;
  source: string;
  sourceTitle?: string;
  children: ReactNode;
}

/** One block of a sheet: its title, what it says, and the source it comes from. */
export function SheetBlock({
  id,
  title,
  source,
  sourceTitle = 'Source',
  children,
}: SheetBlockProps) {
  const titleId = `${id}-title`;
  return (
    <section
      aria-labelledby={titleId}
      className="rounded-lg border border-border bg-surface-raised p-4"
    >
      <h2 id={titleId} className="font-semibold">
        {title}
      </h2>
      <div className="mt-2 text-sm">{children}</div>
      <p className="mt-3 text-xs text-muted">
        {sourceTitle} : {source}
      </p>
    </section>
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
