'use client';

import { useEffect } from 'react';
import type { ReactNode } from 'react';
import {
  type SheetEntry,
  SheetTabs,
  panelId,
  tabId,
} from '@/components/sheet-tabs';
import { SHEET_COLUMN } from '@/lib/sheet-column';
import { useSheetTab } from '@/lib/use-sheet-tab';

interface SheetTab extends SheetEntry {
  panel: ReactNode;
  edgeToEdge?: boolean | undefined;
}

interface SheetLayoutProps {
  header: ReactNode;
  tabs: readonly SheetTab[];
}

export function SheetLayout({ header, tabs }: SheetLayoutProps) {
  const { selected, choose, mainRef, barRef, panelsRef } = useSheetTab(
    tabs.map(({ id }) => id),
    tabId,
  );
  useEffect(() => {
    const bar = barRef.current;
    if (bar === null) return;
    const measure = (): void => {
      document.documentElement.style.setProperty(
        '--sheet-tabs-height',
        `${bar.offsetHeight}px`,
      );
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(bar);
    return () => observer.disconnect();
  }, [barRef]);
  return (
    <main ref={mainRef} className="w-full flex-1 pb-6">
      <div className={`${SHEET_COLUMN} space-y-6 py-6`}>{header}</div>
      <SheetTabs
        entries={tabs}
        selected={selected}
        onChoose={choose}
        barRef={barRef}
      />
      <div ref={panelsRef} className="w-full">
        {tabs.map(({ id, panel, edgeToEdge = false }) => (
          <div
            key={id}
            role="tabpanel"
            id={panelId(id)}
            aria-labelledby={tabId(id)}
            tabIndex={0}
            hidden={id !== selected}
            className="w-full focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
          >
            {edgeToEdge ? (
              panel
            ) : (
              <div className={`${SHEET_COLUMN} pt-6`}>{panel}</div>
            )}
          </div>
        ))}
      </div>
    </main>
  );
}
