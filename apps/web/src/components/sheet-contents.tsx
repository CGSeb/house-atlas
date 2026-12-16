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
const BOTTOM_SLACK_PX = 2;
const USER_SCROLLS = ['wheel', 'touchmove', 'keydown'] as const;

function atPageBottom(): boolean {
  const { scrollHeight } = document.documentElement;
  return (
    window.scrollY > 0 &&
    window.innerHeight + window.scrollY >= scrollHeight - BOTTOM_SLACK_PX
  );
}

function useReadEntry(entries: readonly SheetEntry[]): string | null {
  const [read, setRead] = useState<string | null>(null);
  useEffect(() => {
    const last = entries.at(-1)?.id;
    const markLastAtBottom = () => {
      if (last !== undefined && atPageBottom()) setRead(last);
    };
    const observer = new IntersectionObserver(
      (changes) => {
        const reading = changes.find((change) => change.isIntersecting);
        if (reading !== undefined) setRead(reading.target.id);
        markLastAtBottom();
      },
      { rootMargin: READING_BAND },
    );
    for (const { id } of entries) {
      const element = document.getElementById(id);
      if (element !== null) observer.observe(element);
    }
    window.addEventListener('scroll', markLastAtBottom, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', markLastAtBottom);
    };
  }, [entries]);
  return read;
}

function useChosenEntry(): [string | null, (id: string) => void] {
  const [chosen, setChosen] = useState<string | null>(null);
  useEffect(() => {
    const forget = () => setChosen(null);
    for (const event of USER_SCROLLS) {
      window.addEventListener(event, forget, { passive: true });
    }
    return () => {
      for (const event of USER_SCROLLS) {
        window.removeEventListener(event, forget);
      }
    };
  }, []);
  return [chosen, setChosen];
}

export function SheetContents({ entries }: SheetContentsProps) {
  const read = useReadEntry(entries);
  const [chosen, choose] = useChosenEntry();
  const current = chosen ?? read ?? entries[0]?.id ?? null;
  return (
    <nav
      aria-label="Sommaire de la fiche"
      className="sticky top-0 z-10 -mx-4 border-b border-border bg-background px-4 min-[720px]:-mx-6 min-[720px]:px-6 min-[960px]:static min-[960px]:mx-0 min-[960px]:border-0 min-[960px]:bg-transparent min-[960px]:px-0"
    >
      <ul className="flex gap-1 overflow-x-auto py-2 min-[960px]:flex-col min-[960px]:overflow-visible">
        {entries.map(({ id, label }) => (
          <li key={id} className="flex-none">
            <a
              href={`#${id}`}
              aria-current={id === current ? 'true' : undefined}
              onClick={() => choose(id)}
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
