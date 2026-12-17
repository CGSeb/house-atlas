'use client';

import type { ReactNode } from 'react';
import {
  type SheetEntry,
  SheetTabs,
  panelId,
  tabId,
} from '@/components/sheet-tabs';
import { useMediaQuery } from '@/lib/use-media-query';
import { SHEET_DESKTOP, useSheetTab } from '@/lib/use-sheet-tab';

interface SheetTab extends SheetEntry {
  panel: ReactNode;
}

interface SheetLayoutProps {
  header: ReactNode;
  summary: ReactNode;
  map: ReactNode;
  tabs: readonly SheetTab[];
}

export function SheetLayout({ header, summary, map, tabs }: SheetLayoutProps) {
  const vertical = useMediaQuery(SHEET_DESKTOP);
  const { selected, choose, mainRef, barRef, columnRef, panelsRef } =
    useSheetTab(
      tabs.map(({ id }) => id),
      tabId,
    );
  return (
    <main
      ref={mainRef}
      className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-6 min-[720px]:px-6"
    >
      {header}
      {summary}
      <div className="grid grid-cols-1 gap-6 min-[960px]:grid-cols-[18rem_minmax(0,1fr)] min-[960px]:items-start">
        <div
          ref={columnRef}
          className="contents min-[960px]:sticky min-[960px]:top-4 min-[960px]:block min-[960px]:space-y-4"
        >
          {map}
          <SheetTabs
            entries={tabs}
            selected={selected}
            vertical={vertical}
            onChoose={choose}
            barRef={barRef}
          />
        </div>
        <div ref={panelsRef} className="min-w-0">
          {tabs.map(({ id, panel }) => (
            <div
              key={id}
              role="tabpanel"
              id={panelId(id)}
              aria-labelledby={tabId(id)}
              tabIndex={0}
              hidden={id !== selected}
              className="rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {panel}
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
