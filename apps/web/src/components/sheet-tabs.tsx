'use client';

import { type KeyboardEvent, type Ref, useLayoutEffect, useRef } from 'react';
import { SHEET_COLUMN } from '@/lib/sheet-column';

export interface SheetEntry {
  id: string;
  label: string;
}

type TabChoice = 'pointer' | 'keyboard';

interface SheetTabsProps {
  entries: readonly SheetEntry[];
  selected: string;
  onChoose: (id: string, choice: TabChoice) => void;
  barRef?: Ref<HTMLDivElement> | undefined;
}

export const tabId = (id: string): string => `${id}-tab`;
export const panelId = (id: string): string => `${id}-panel`;

const STEPS: Readonly<Record<string, number>> = {
  ArrowLeft: -1,
  ArrowRight: 1,
};

function nextIndex(key: string, index: number, count: number): number | null {
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  const step = STEPS[key];
  return step === undefined ? null : (index + step + count) % count;
}

function revealSelected(list: HTMLElement | null): void {
  const tab = list?.querySelector('[aria-selected="true"]') ?? null;
  if (list === null || tab === null) return;
  const strip = list.getBoundingClientRect();
  const box = tab.getBoundingClientRect();
  const before = Math.min(0, box.left - strip.left);
  const after = Math.max(0, box.right - strip.right);
  const offset = before === 0 ? after : before;
  if (offset !== 0) list.scrollLeft += offset;
}

export function SheetTabs({
  entries,
  selected,
  onChoose,
  barRef,
}: SheetTabsProps) {
  const listRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => revealSelected(listRef.current), [selected]);
  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const next = nextIndex(event.key, index, entries.length);
    const entry = next === null ? undefined : entries[next];
    if (entry === undefined) return;
    event.preventDefault();
    onChoose(entry.id, 'keyboard');
  };
  return (
    <div
      ref={barRef}
      className="sticky top-0 z-10 border-b border-border bg-surface-raised"
    >
      <div
        ref={listRef}
        role="tablist"
        aria-label="Rubriques de la fiche"
        aria-orientation="horizontal"
        className={`${SHEET_COLUMN} flex gap-1 overflow-x-auto py-2`}
      >
        {entries.map(({ id, label }, index) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={tabId(id)}
            aria-selected={id === selected}
            aria-controls={panelId(id)}
            tabIndex={id === selected ? 0 : -1}
            onClick={() => onChoose(id, 'pointer')}
            onKeyDown={(event) => onKeyDown(event, index)}
            className="flex-none cursor-pointer rounded-full px-4 py-2 text-sm whitespace-nowrap text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent not-aria-selected:hover:text-foreground aria-selected:bg-foreground aria-selected:font-semibold aria-selected:text-surface-raised"
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
