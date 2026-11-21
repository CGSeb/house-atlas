'use client';

import type { AddressSuggestion } from '@house-atlas/shared';
import { Search } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AddressSearch } from '@/components/address-search';
import { Button } from '@/components/button';
import type { AddressSearchPrefill } from '@/lib/use-address-search-field';

interface SiteHeaderProps {
  onSelectAddress: (suggestion: AddressSuggestion) => void;
  prefill?: { key: number; value?: AddressSearchPrefill | undefined };
  brandAsHeading?: boolean;
}

function Brand({ asHeading }: { asHeading: boolean }) {
  const link = (
    <Link
      href="/"
      className="text-lg font-bold whitespace-nowrap text-foreground no-underline"
    >
      House Atlas
    </Link>
  );
  return asHeading ? <h1 className="contents">{link}</h1> : link;
}

function makeOthersInert(element: HTMLElement): () => void {
  const changed: Element[] = [];
  let node: HTMLElement | null = element;
  while (node !== null && node !== document.body) {
    const parent: HTMLElement | null = node.parentElement;
    for (const sibling of parent?.children ?? []) {
      if (sibling !== node && !sibling.hasAttribute('inert')) {
        sibling.setAttribute('inert', '');
        changed.push(sibling);
      }
    }
    node = parent;
  }
  return () => {
    for (const element of changed) element.removeAttribute('inert');
  };
}

function useSearchOverlay() {
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const restoreOthers = useRef<() => void>(() => undefined);

  const close = useCallback((): void => {
    restoreOthers.current();
    setOpen(false);
    opener.current?.focus();
  }, []);

  useEffect(() => {
    const element = panel.current;
    if (!open || element === null) return;
    restoreOthers.current = makeOthersInert(element);
    element.querySelector('input')?.focus();
    const closeOnEscape = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') close();
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('keydown', closeOnEscape);
      restoreOthers.current();
    };
  }, [open, close]);

  return { open, opener, panel, show: (): void => setOpen(true), close };
}

export function SiteHeader({
  onSelectAddress,
  prefill,
  brandAsHeading = false,
}: SiteHeaderProps) {
  const { open, opener, panel, show, close } = useSearchOverlay();

  return (
    <header className="relative z-30 flex h-15 flex-none items-center gap-3 border-b border-border bg-surface-raised px-4 min-[720px]:gap-6 min-[720px]:px-6">
      <Brand asHeading={brandAsHeading} />
      <div
        ref={panel}
        role={open ? 'dialog' : undefined}
        aria-modal={open ? true : undefined}
        aria-label={open ? 'Rechercher une adresse' : undefined}
        className={
          open
            ? 'fixed inset-0 z-40 flex items-start gap-2 bg-background p-4'
            : 'hidden max-w-[520px] flex-1 min-[720px]:block'
        }
      >
        <AddressSearch
          key={prefill?.key}
          prefill={prefill?.value}
          onSelect={(suggestion) => {
            if (open) close();
            onSelectAddress(suggestion);
          }}
        />
        {open ? (
          <Button variant="quiet" onClick={close}>
            Fermer
          </Button>
        ) : null}
      </div>
      <nav
        aria-label="Navigation du site"
        className="ml-auto flex items-center gap-2"
      >
        <Button
          ref={opener}
          variant="quiet"
          aria-label="Rechercher une adresse"
          aria-expanded={open}
          onClick={show}
          className="px-2.5 min-[720px]:hidden"
        >
          <Search aria-hidden className="size-5" />
        </Button>
        <Link
          href="/"
          className="rounded-full px-3 py-2 font-medium text-foreground hover:bg-surface-sunken"
        >
          Carte
        </Link>
      </nav>
    </header>
  );
}
