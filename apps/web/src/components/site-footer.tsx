import Link from 'next/link';

interface SiteFooterProps {
  onSources?: boolean;
}

export function SiteFooter({ onSources = false }: SiteFooterProps) {
  return (
    <footer className="flex-none border-t border-border px-4 py-3 text-center text-sm text-muted min-[720px]:px-6">
      <p>
        House Atlas ·{' '}
        <Link
          href="/sources"
          aria-current={onSources ? 'page' : undefined}
          className="text-foreground underline aria-[current=page]:font-semibold aria-[current=page]:text-foreground aria-[current=page]:no-underline"
        >
          Sources des données
        </Link>{' '}
        · Le site ne montre aucune vente individuelle.
      </p>
    </footer>
  );
}
