'use client';

import type { ReactNode } from 'react';

interface ServicesDetailPanelProps {
  name: string;
  value: string;
  explanation: ReactNode;
}

export function ServicesDetailPanel({
  name,
  value,
  explanation,
}: ServicesDetailPanelProps) {
  return (
    <div className="bg-foreground text-surface-raised">
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a scrollable detail must take the focus so the keyboard can scroll it; the rule only allows widget roles on tabIndex
        tabIndex={0}
        aria-label="Détail du service choisi"
        className="sticky top-[var(--sheet-tabs-height,0px)] max-h-[calc(100dvh_-_var(--sheet-tabs-height,0px))] overflow-y-auto overscroll-contain px-8 py-6 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
      >
        <p className="wrap-break-word">
          <span className="block text-sm leading-5">{name}</span>{' '}
          <span className="block text-3xl leading-9 font-extrabold tabular-nums">
            {value}
          </span>
        </p>
        <div className="space-y-2 leading-7 wrap-break-word">{explanation}</div>
      </div>
    </div>
  );
}
