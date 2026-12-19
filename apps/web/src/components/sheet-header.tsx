import { Map as MapIcon } from 'lucide-react';
import Link from 'next/link';
import { buttonStyle } from '@/components/button';
import { Breadcrumb, type BreadcrumbItem } from '@/components/breadcrumb';
import { CopyLinkButton } from '@/components/copy-link-button';

const MAP_ZOOM = 18;

export interface SheetCrumbs {
  commune: { name: string; code: string | null };
  neighbourhood: { name: string; code: string } | null;
}

interface SheetHeaderProps {
  title: string;
  summary: string;
  crumbs: SheetCrumbs | null;
  position: { latitude: number; longitude: number };
}

function communeCrumb({ name, code }: SheetCrumbs['commune']): BreadcrumbItem {
  if (code === null) return { key: 'commune', content: name };
  return {
    key: 'commune',
    content: (
      <Link
        href={`/communes/${encodeURIComponent(code)}`}
        className="text-foreground underline"
      >
        {name}
      </Link>
    ),
  };
}

function crumbItems({ commune, neighbourhood }: SheetCrumbs): BreadcrumbItem[] {
  const communeItem = communeCrumb(commune);
  if (neighbourhood === null) return [communeItem];
  return [
    communeItem,
    {
      key: 'neighbourhood',
      content: (
        <Link
          href={`/quartiers/${encodeURIComponent(neighbourhood.code)}`}
          className="text-foreground underline"
        >
          {neighbourhood.name}
        </Link>
      ),
    },
  ];
}

export function SheetHeader({
  title,
  summary,
  crumbs,
  position,
}: SheetHeaderProps) {
  return (
    <header className="space-y-3">
      {crumbs === null ? null : <Breadcrumb items={crumbItems(crumbs)} />}
      <div>
        <h1 className="text-2xl font-extrabold min-[720px]:text-page-title">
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
