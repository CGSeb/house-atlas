import { type ReactNode, useId } from 'react';
import { SHEET_FRAME } from '@/lib/sheet-column';
import { SourceDisclosure } from './source-disclosure';

interface SectionSource {
  name: string;
  date?: string | undefined;
  title?: string | undefined;
  details: ReactNode;
}

interface SectionProps {
  title: string;
  lede?: string | undefined;
  children: ReactNode;
  source?: SectionSource | undefined;
  id?: string | undefined;
  edgeToEdge?: boolean | undefined;
}

function Source({ source }: { source: SectionSource | undefined }) {
  if (source === undefined) return null;
  return (
    <SourceDisclosure
      name={source.name}
      date={source.date}
      title={source.title}
    >
      {source.details}
    </SourceDisclosure>
  );
}

function EdgeToEdgeSection({
  title,
  lede,
  children,
  source,
  id,
}: SectionProps) {
  const titleId = useId();
  return (
    <section
      id={id}
      aria-labelledby={titleId}
      className="scroll-mt-20 bg-surface-raised"
    >
      <h2 id={titleId} className="sr-only">
        {title}
      </h2>
      {lede === undefined ? null : (
        <p className={`${SHEET_FRAME} py-4 text-sm text-muted`}>{lede}</p>
      )}
      {children}
      <div className={SHEET_FRAME}>
        <Source source={source} />
      </div>
    </section>
  );
}

function CardSection({ title, lede, children, source, id }: SectionProps) {
  const titleId = useId();
  return (
    <section
      id={id}
      aria-labelledby={titleId}
      className="scroll-mt-20 rounded-xl border border-border bg-surface-raised p-4.5 min-[720px]:p-6"
    >
      <h2 id={titleId} className="text-section-title font-extrabold">
        {title}
      </h2>
      {lede === undefined ? null : (
        <p className="mt-1 text-sm text-muted">{lede}</p>
      )}
      <div className="mt-4">{children}</div>
      <Source source={source} />
    </section>
  );
}

export function Section({ edgeToEdge = false, ...props }: SectionProps) {
  return edgeToEdge ? (
    <EdgeToEdgeSection {...props} />
  ) : (
    <CardSection {...props} />
  );
}
