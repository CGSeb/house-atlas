'use client';

import type { AddressSuggestion } from '@house-atlas/shared';
import { ChevronLeft, Map as MapIcon, Search } from 'lucide-react';
import Link from 'next/link';
import { Fragment } from 'react';
import { Button, buttonStyle } from '@/components/button';
import { CopyLinkButton } from '@/components/copy-link-button';
import { SearchOverlay } from '@/components/search-overlay';
import { SiteBrand } from '@/components/site-brand';
import { mapHrefAt } from '@/lib/map-url';
import { useSearchOverlay } from '@/lib/use-search-overlay';

export interface SummaryPiece {
  text: string;
  lead?: string;
  href?: `/quartiers/${string}` | `/communes/${string}`;
}

interface AddressHeaderProps {
  address: string;
  summary: readonly SummaryPiece[];
  position: { latitude: number; longitude: number };
  onSelectAddress: (suggestion: AddressSuggestion) => void;
}

function Brand() {
  return (
    <Link
      href="/"
      aria-label="House Atlas, accueil"
      className="col-start-1 row-start-1 inline-flex size-10 items-center justify-center rounded-md text-foreground no-underline focus-visible:outline-2 focus-visible:outline-accent min-[960px]:h-auto min-[960px]:w-auto min-[960px]:self-stretch min-[960px]:rounded-none min-[960px]:border-r min-[960px]:border-border min-[960px]:pr-6"
    >
      <ChevronLeft aria-hidden className="size-6 min-[960px]:hidden" />
      <span className="hidden font-extrabold min-[960px]:inline">
        <SiteBrand />
      </span>
    </Link>
  );
}

function Summary({ pieces }: { pieces: readonly SummaryPiece[] }) {
  if (pieces.length === 0) return null;
  return (
    <p className="col-span-3 row-start-2 text-muted min-[960px]:min-w-0">
      {pieces.map((piece, index) => (
        <Fragment key={`${piece.lead ?? ''}${piece.text}`}>
          {index === 0 ? null : ', '}
          {piece.lead}
          {piece.href === undefined ? (
            piece.text
          ) : (
            <Link href={piece.href} className="text-foreground underline">
              {piece.text}
            </Link>
          )}
        </Fragment>
      ))}
    </p>
  );
}

function MapLink({
  position,
  className,
}: {
  position: AddressHeaderProps['position'];
  className: string;
}) {
  return (
    <Link
      href={mapHrefAt(position)}
      className={`${buttonStyle('primary')} ${className}`}
    >
      <MapIcon aria-hidden className="size-4" />
      Voir sur la carte
    </Link>
  );
}

export function AddressHeader({
  address,
  summary,
  position,
  onSelectAddress,
}: AddressHeaderProps) {
  const overlay = useSearchOverlay();
  return (
    <header className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2 gap-y-3 bg-surface-raised px-4 py-3 min-[960px]:flex min-[960px]:gap-6 min-[960px]:px-8 min-[960px]:py-5">
      <Brand />
      <div className="contents min-[960px]:flex min-[960px]:min-w-0 min-[960px]:flex-1 min-[960px]:flex-wrap min-[960px]:items-baseline min-[960px]:gap-x-3 min-[960px]:gap-y-1">
        <h1 className="col-start-2 row-start-1 min-w-0 truncate text-lg font-extrabold min-[960px]:overflow-visible min-[960px]:text-2xl min-[960px]:break-words min-[960px]:whitespace-normal">
          {address}
        </h1>
        <Summary pieces={summary} />
      </div>
      <Button
        ref={overlay.opener}
        variant="quiet"
        aria-label="Rechercher une adresse"
        aria-expanded={overlay.open}
        onClick={overlay.show}
        className="col-start-3 row-start-1 px-2.5"
      >
        <Search aria-hidden className="size-5" />
      </Button>
      <div className="col-span-3 flex flex-wrap items-center gap-2 min-[960px]:flex-none">
        <MapLink position={position} className="min-[960px]:hidden" />
        <CopyLinkButton />
        <MapLink position={position} className="max-[959px]:hidden" />
      </div>
      <SearchOverlay overlay={overlay} onSelectAddress={onSelectAddress} />
    </header>
  );
}
