import type { ReactNode } from 'react';
import { type SheetEntry, SheetContents } from '@/components/sheet-contents';

interface SheetLayoutProps {
  header: ReactNode;
  summary: ReactNode;
  map: ReactNode;
  entries: readonly SheetEntry[];
  children: ReactNode;
}

export function SheetLayout({
  header,
  summary,
  map,
  entries,
  children,
}: SheetLayoutProps) {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-6 min-[720px]:px-6">
      {header}
      {summary}
      <div className="grid grid-cols-1 gap-6 min-[960px]:grid-cols-[18rem_minmax(0,1fr)] min-[960px]:items-start">
        <div className="contents min-[960px]:sticky min-[960px]:top-4 min-[960px]:block min-[960px]:space-y-4">
          {map}
          <SheetContents entries={entries} />
        </div>
        <div className="min-w-0 space-y-6">{children}</div>
      </div>
    </main>
  );
}
