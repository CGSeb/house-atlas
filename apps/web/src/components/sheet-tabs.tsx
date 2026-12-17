'use client';

import { type KeyboardEvent, type Ref, useLayoutEffect, useRef } from 'react';

export interface SheetEntry {
  id: string;
  label: string;
}

type TabChoice = 'pointer' | 'keyboard';

interface SheetTabsProps {
  entries: readonly SheetEntry[];
  selected: string;
  vertical: boolean;
  onChoose: (id: string, choice: TabChoice) => void;
  barRef?: Ref<HTMLDivElement> | undefined;
}

export const tabId = (id: string): string => `${id}-tab`;
export const panelId = (id: string): string => `${id}-panel`;

const STEPS: Readonly<Record<string, number>> = {
  ArrowLeft: -1,
  ArrowRight: 1,
};
const VERTICAL_STEPS: Readonly<Record<string, number>> = {
  ArrowUp: -1,
  ArrowDown: 1,
};

function nextIndex(
  key: string,
  index: number,
  count: number,
  vertical: boolean,
): number | null {
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  const step = STEPS[key] ?? (vertical ? VERTICAL_STEPS[key] : undefined);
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
  vertical,
  onChoose,
  barRef,
}: SheetTabsProps) {
  const listRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => revealSelected(listRef.current), [selected]);
  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const next = nextIndex(event.key, index, entries.length, vertical);
    const entry = next === null ? undefined : entries[next];
    if (entry === undefined) return;
    event.preventDefault();
    onChoose(entry.id, 'keyboard');
  };
  return (
    <div
      ref={barRef}
      className="sticky top-0 z-10 -mx-4 border-b border-border bg-background px-4 min-[720px]:-mx-6 min-[720px]:px-6 min-[960px]:static min-[960px]:mx-0 min-[960px]:border-0 min-[960px]:bg-transparent min-[960px]:px-0"
    >
      <div
        ref={listRef}
        role="tablist"
        aria-label="Rubriques de la fiche"
        aria-orientation={vertical ? 'vertical' : 'horizontal'}
        className="flex gap-1 overflow-x-auto py-2 min-[960px]:flex-col min-[960px]:overflow-visible"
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
            className="flex-none cursor-pointer rounded-full px-3 py-1.5 text-left text-sm whitespace-nowrap text-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent aria-selected:bg-surface-sunken aria-selected:font-semibold aria-selected:text-foreground min-[960px]:rounded-lg"
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
