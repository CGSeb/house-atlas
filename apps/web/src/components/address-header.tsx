'use client';

import {
  ADDRESS_QUERY_MAX_LENGTH,
  type AddressSuggestion,
} from '@house-atlas/shared';
import { ChevronLeft, Map as MapIcon, Search, X } from 'lucide-react';
import Link from 'next/link';
import { Fragment } from 'react';
import { AddressSearchResults } from '@/components/address-search-results';
import { Button, buttonStyle } from '@/components/button';
import { CopyLinkButton } from '@/components/copy-link-button';
import { SiteBrand } from '@/components/site-brand';
import { mapHrefAt } from '@/lib/map-url';
import { useHeaderSearch } from '@/lib/use-header-search';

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

type HeaderSearch = ReturnType<typeof useHeaderSearch>;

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

function Summary({
  pieces,
  masked,
}: {
  pieces: readonly SummaryPiece[];
  masked: boolean;
}) {
  if (pieces.length === 0) return null;
  return (
    <p
      className={`col-span-3 row-start-2 text-muted min-[960px]:min-w-0 ${masked ? 'invisible' : ''}`}
    >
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

function SearchArea({
  search,
  address,
}: {
  search: HeaderSearch;
  address: string;
}) {
  return (
    <div
      ref={search.scopeRef}
      onBlur={search.onBlur}
      className={`relative col-start-2 row-start-1 min-w-0 ${search.open ? 'min-[960px]:flex-1' : ''}`}
    >
      <h1
        className={`min-w-0 truncate text-lg font-extrabold min-[960px]:overflow-visible min-[960px]:text-2xl min-[960px]:break-words min-[960px]:whitespace-normal ${search.open ? 'invisible' : ''}`}
      >
        {address}
      </h1>
      <div
        inert={!search.open}
        className={`absolute inset-y-0 right-0 overflow-hidden transition-[width] duration-200 motion-reduce:transition-none ${search.open ? 'w-full' : 'w-0'}`}
      >
        <input
          ref={search.fieldRef}
          type="search"
          autoComplete="off"
          enterKeyHint="search"
          maxLength={ADDRESS_QUERY_MAX_LENGTH}
          placeholder="Rechercher une adresse"
          value={search.query}
          onChange={(event) => search.change(event.target.value)}
          onKeyDown={search.onFieldKeyDown}
          className="h-full w-full rounded-md border-2 border-foreground bg-surface-raised px-3 text-sm text-foreground placeholder:text-muted focus:border-accent"
        />
      </div>
      {search.open ? (
        <div className="absolute inset-x-0 top-full z-30">
          <AddressSearchResults
            listRef={search.listRef}
            state={search.state}
            onSelect={search.choose}
            onSuggestionKeyDown={search.onSuggestionKeyDown}
          />
        </div>
      ) : null}
    </div>
  );
}

function SearchTrigger({ search }: { search: HeaderSearch }) {
  return (
    <Button
      ref={search.triggerRef}
      variant="quiet"
      aria-label={search.open ? 'Fermer' : 'Rechercher une adresse'}
      onClick={search.open ? search.close : search.show}
      onPointerDown={
        search.open ? (event) => event.stopPropagation() : undefined
      }
      onKeyDown={
        search.open
          ? (event) => {
              if (event.key === 'Escape') search.close();
            }
          : undefined
      }
      className="col-start-3 row-start-1 px-2.5"
    >
      {search.open ? (
        <X aria-hidden className="size-5" />
      ) : (
        <Search aria-hidden className="size-5" />
      )}
    </Button>
  );
}

export function AddressHeader({
  address,
  summary,
  position,
  onSelectAddress,
}: AddressHeaderProps) {
  const search = useHeaderSearch(onSelectAddress);
  return (
    <header className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2 gap-y-3 bg-surface-raised px-4 py-3 min-[960px]:flex min-[960px]:gap-6 min-[960px]:px-8 min-[960px]:py-5">
      <Brand />
      <div className="contents min-[960px]:flex min-[960px]:min-w-0 min-[960px]:flex-1 min-[960px]:flex-wrap min-[960px]:items-baseline min-[960px]:gap-x-3 min-[960px]:gap-y-1">
        <SearchArea search={search} address={address} />
        <Summary pieces={summary} masked={search.open} />
      </div>
      <SearchTrigger search={search} />
      <div className="col-span-3 flex flex-wrap items-center gap-2 min-[960px]:flex-none">
        <MapLink position={position} className="min-[960px]:hidden" />
        <CopyLinkButton />
        <MapLink position={position} className="max-[959px]:hidden" />
      </div>
    </header>
  );
}
