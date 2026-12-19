import { type ReactNode, useId } from 'react';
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
}

export function Section({ title, lede, children, source, id }: SectionProps) {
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
      {source === undefined ? null : (
        <SourceDisclosure
          name={source.name}
          date={source.date}
          title={source.title}
        >
          {source.details}
        </SourceDisclosure>
      )}
    </section>
  );
}
