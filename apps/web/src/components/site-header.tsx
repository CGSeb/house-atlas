'use client';

import type { AddressSuggestion } from '@house-atlas/shared';
import { Search } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Button } from '@/components/button';
import { SearchOverlay, type SearchPrefill } from '@/components/search-overlay';
import { SiteBrand } from '@/components/site-brand';
import { MAP_PATH } from '@/lib/map-url';
import { useSearchOverlay } from '@/lib/use-search-overlay';

interface SiteHeaderProps {
  onSelectAddress?: ((suggestion: AddressSuggestion) => void) | undefined;
  prefill?: SearchPrefill;
  brandAsHeading?: boolean;
  onMap?: boolean;
}

function Brand({ asHeading }: { asHeading: boolean }) {
  const link = (
    <Link href="/" className="font-extrabold text-foreground no-underline">
      <SiteBrand />
    </Link>
  );
  return asHeading ? <h1 className="contents">{link}</h1> : link;
}

interface SiteNavProps {
  onMap: boolean;
  children?: ReactNode;
}

function SiteNav({ onMap, children }: SiteNavProps) {
  return (
    <nav
      aria-label="Navigation du site"
      className="ml-auto flex items-center gap-2"
    >
      {children}
      <Link
        href={MAP_PATH}
        aria-current={onMap ? 'page' : undefined}
        className="rounded-full px-3 py-2 font-semibold text-foreground hover:bg-surface-raised aria-[current=page]:bg-surface-raised"
      >
        Carte
      </Link>
    </nav>
  );
}

interface HeaderSearchProps {
  onSelectAddress: (suggestion: AddressSuggestion) => void;
  prefill: SiteHeaderProps['prefill'];
  onMap: boolean;
}

function HeaderSearch({ onSelectAddress, prefill, onMap }: HeaderSearchProps) {
  const overlay = useSearchOverlay();

  return (
    <>
      <SearchOverlay
        overlay={overlay}
        onSelectAddress={onSelectAddress}
        prefill={prefill}
        closedClassName="hidden max-w-[520px] flex-1 min-[720px]:block"
      />
      <SiteNav onMap={onMap}>
        <Button
          ref={overlay.opener}
          variant="quiet"
          aria-label="Rechercher une adresse"
          aria-expanded={overlay.open}
          onClick={overlay.show}
          className="px-2.5 min-[720px]:hidden"
        >
          <Search aria-hidden className="size-5" />
        </Button>
      </SiteNav>
    </>
  );
}

export function SiteHeader({
  onSelectAddress,
  prefill,
  brandAsHeading = false,
  onMap = false,
}: SiteHeaderProps) {
  return (
    <header className="relative z-30 flex h-15 flex-none items-center gap-3 border-b border-border bg-sky px-4 min-[720px]:gap-6 min-[720px]:px-6">
      <Brand asHeading={brandAsHeading} />
      {onSelectAddress === undefined ? (
        <SiteNav onMap={onMap} />
      ) : (
        <HeaderSearch
          onSelectAddress={onSelectAddress}
          prefill={prefill}
          onMap={onMap}
        />
      )}
    </header>
  );
}
