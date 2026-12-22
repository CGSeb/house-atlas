'use client';

import { ChevronDown } from 'lucide-react';
import { type ReactNode, useId, useState } from 'react';
import { useMediaQuery } from '@/lib/use-media-query';
import { SHEET_FRAME } from '@/lib/sheet-column';
import { type DrawingRow, DrawingRows } from './drawing-rows';

const WIDE_WINDOW = '(min-width: 960px)';

type ColumnBody = { rows: readonly DrawingRow[] } | { text: ReactNode };

interface ColumnGroup {
  title: string;
  body: ColumnBody;
}

export interface DrawingColumn {
  key: string;
  title?: string;
  body: ColumnBody | { groups: readonly ColumnGroup[] };
  fold?: { name: string; value: ReactNode };
}

interface DrawingColumnsProps {
  columns: readonly DrawingColumn[];
  note?: ReactNode;
  aside?: ReactNode;
  source?: ReactNode;
}

const PER_ROW = [
  'min-[960px]:grid-cols-1',
  'min-[960px]:grid-cols-2',
  'min-[960px]:grid-cols-3',
] as const;

export function columnGrid(count: number): string {
  return PER_ROW[Math.min(Math.max(count, 1), PER_ROW.length) - 1] ?? '';
}

function Body({ body }: { body: ColumnBody }) {
  if ('rows' in body) return <DrawingRows rows={body.rows} />;
  return <div className="leading-relaxed">{body.text}</div>;
}

function ColumnContent({ body }: Pick<DrawingColumn, 'body'>) {
  if (!('groups' in body)) return <Body body={body} />;
  return (
    <div className="space-y-6">
      {body.groups.map((group) => (
        <div key={group.title} className="space-y-3">
          <h4 className="font-semibold">{group.title}</h4>
          <Body body={group.body} />
        </div>
      ))}
    </div>
  );
}

function OpenColumn({
  title,
  body,
}: {
  title: string | undefined;
  body: DrawingColumn['body'];
}) {
  return (
    <div className="min-w-0 space-y-3 py-4 min-[960px]:py-0">
      {title === undefined ? null : (
        <h3 className="text-section-title font-extrabold">{title}</h3>
      )}
      <ColumnContent body={body} />
    </div>
  );
}

function FoldedColumn({
  fold,
  body,
}: Required<Pick<DrawingColumn, 'fold' | 'body'>>) {
  const [open, setOpen] = useState(false);
  const contentId = useId();
  return (
    <div className="-mt-px min-w-0 border-y border-border">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={contentId}
          onClick={() => setOpen((current) => !current)}
          className="flex w-full items-start gap-3 py-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <span className="flex-1">{fold.name}</span>
          <span className="text-right font-semibold [overflow-wrap:anywhere]">
            {fold.value}
          </span>
          <ChevronDown
            aria-hidden
            className={`mt-0.5 size-5 shrink-0 ${open ? 'rotate-180' : ''}`}
          />
        </button>
      </h3>
      <div id={contentId} hidden={!open} className="pb-4">
        <ColumnContent body={body} />
      </div>
    </div>
  );
}

function Column({
  column,
  desktop,
}: {
  column: DrawingColumn;
  desktop: boolean;
}) {
  if (column.fold === undefined || desktop) {
    return <OpenColumn title={column.title} body={column.body} />;
  }
  return <FoldedColumn fold={column.fold} body={column.body} />;
}

export function DrawingRightHalf({ children }: { children: ReactNode }) {
  return (
    <div inert className="hidden h-full min-[960px]:block">
      {children}
    </div>
  );
}

export function DrawingColumns({
  columns,
  note,
  aside,
  source,
}: DrawingColumnsProps) {
  const desktop = useMediaQuery(WIDE_WINDOW);
  return (
    <div className="bg-surface-raised">
      <div className={`${SHEET_FRAME} space-y-6 py-6`}>
        {aside === undefined ? null : (
          <div className="min-[960px]:sr-only">{aside}</div>
        )}
        {note === undefined ? null : <div>{note}</div>}
        <div
          className={`grid grid-cols-1 gap-x-12 min-[960px]:gap-y-8 ${columnGrid(columns.length)}`}
        >
          {columns.map((column) => (
            <Column key={column.key} column={column} desktop={desktop} />
          ))}
        </div>
        {source === undefined ? null : <div>{source}</div>}
      </div>
    </div>
  );
}
