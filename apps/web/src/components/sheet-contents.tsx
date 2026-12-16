'use client';

import { useEffect, useState } from 'react';

export interface SheetEntry {
  id: string;
  label: string;
}

interface SheetContentsProps {
  entries: readonly SheetEntry[];
}

const READING_BAND = '-80px 0px -70% 0px';

function useCurrentEntry(entries: readonly SheetEntry[]): string | null {
  const [current, setCurrent] = useState<string | null>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (changes) => {
        const reading = changes.find((change) => change.isIntersecting);
        if (reading !== undefined) setCurrent(reading.target.id);
      },
      { rootMargin: READING_BAND },
    );
    for (const { id } of entries) {
      const element = document.getElementById(id);
      if (element !== null) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [entries]);
  return current ?? entries[0]?.id ?? null;
}

export function SheetContents({ entries }: SheetContentsProps) {
  const current = useCurrentEntry(entries);
  return (
    <nav
      aria-label="Sommaire de la fiche"
      className="sticky top-0 z-10 -mx-4 border-b border-border bg-background px-4 min-[960px]:static min-[960px]:mx-0 min-[960px]:border-0 min-[960px]:bg-transparent min-[960px]:px-0"
    >
      <ul className="flex gap-1 overflow-x-auto py-2 min-[960px]:flex-col min-[960px]:overflow-visible">
        {entries.map(({ id, label }) => (
          <li key={id} className="flex-none">
            <a
              href={`#${id}`}
              aria-current={id === current ? 'true' : undefined}
              className="block rounded-full px-3 py-1.5 text-sm whitespace-nowrap text-muted hover:text-foreground aria-[current=true]:bg-surface-sunken aria-[current=true]:font-semibold aria-[current=true]:text-foreground min-[960px]:rounded-lg"
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
