import Link from 'next/link';

interface DwellingLinkProps {
  addressId: string;
}

/** The way from the map to the sheet of an address, at a URL that can be shared. */
export function DwellingLink({ addressId }: DwellingLinkProps) {
  return (
    <Link
      href={`/habitations/${encodeURIComponent(addressId)}`}
      className="mt-3 inline-block font-semibold text-foreground underline"
    >
      Ouvrir la fiche
    </Link>
  );
}
