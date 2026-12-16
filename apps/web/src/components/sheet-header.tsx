import { Map as MapIcon } from 'lucide-react';
import Link from 'next/link';
import { buttonStyle } from '@/components/button';
import { CopyLinkButton } from '@/components/copy-link-button';

const MAP_ZOOM = 18;

export interface SheetCrumbs {
  commune: string;
  neighbourhood: { name: string; code: string } | null;
}

interface SheetHeaderProps {
  title: string;
  summary: string;
  crumbs: SheetCrumbs | null;
  position: { latitude: number; longitude: number };
}

function Breadcrumb({ commune, neighbourhood }: SheetCrumbs) {
  return (
    <nav aria-label="Fil d’Ariane" className="text-sm text-muted">
      <ol className="flex flex-wrap gap-x-1.5">
        <li>{commune}</li>
        {neighbourhood === null ? null : (
          <li>
            <span aria-hidden className="mr-1.5">
              ›
            </span>
            <Link
              href={`/carte?quartier=${encodeURIComponent(neighbourhood.code)}`}
              className="text-accent underline"
            >
              {neighbourhood.name}
            </Link>
          </li>
        )}
      </ol>
    </nav>
  );
}

export function SheetHeader({
  title,
  summary,
  crumbs,
  position,
}: SheetHeaderProps) {
  return (
    <header className="space-y-3">
      {crumbs === null ? null : <Breadcrumb {...crumbs} />}
      <div>
        <h1 className="text-2xl font-semibold min-[720px]:text-page-title">
          {title}
        </h1>
        {summary === '' ? null : <p className="mt-1 text-muted">{summary}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href={`/carte#${MAP_ZOOM}/${position.latitude}/${position.longitude}`}
          className={buttonStyle('secondary')}
        >
          <MapIcon aria-hidden className="size-4" />
          Voir sur la carte
        </Link>
        <CopyLinkButton />
      </div>
    </header>
  );
}
