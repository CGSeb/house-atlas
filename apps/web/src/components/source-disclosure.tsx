import type { ReactNode } from 'react';

interface SourceDisclosureProps {
  name: string;
  date?: string | undefined;
  title?: string | undefined;
  children: ReactNode;
}

export function SourceDisclosure({
  name,
  date,
  title = 'Source',
  children,
}: SourceDisclosureProps) {
  return (
    <details className="group mt-4 text-xs text-muted">
      <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
        {title} : {name}
        {date === undefined ? null : ` · ${date}`}
        <span className="underline group-open:hidden"> · détail</span>
      </summary>
      <div className="mt-1">{children}</div>
    </details>
  );
}
