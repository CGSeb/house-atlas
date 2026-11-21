import type { ReactNode } from 'react';

interface SourceDisclosureProps {
  name: string;
  date: string;
  children: ReactNode;
}

export function SourceDisclosure({
  name,
  date,
  children,
}: SourceDisclosureProps) {
  return (
    <details className="group mt-4 text-xs text-muted">
      <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
        Source : {name} · {date}
        <span className="underline group-open:hidden"> · détail</span>
      </summary>
      <div className="mt-1">{children}</div>
    </details>
  );
}
