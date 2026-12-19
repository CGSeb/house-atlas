import Link from 'next/link';
import { buttonStyle } from '@/components/button';

interface DwellingLinkProps {
  addressId: string;
  label?: string;
}

export function DwellingLink({
  addressId,
  label = 'Ouvrir la fiche',
}: DwellingLinkProps) {
  return (
    <Link
      href={`/habitations/${encodeURIComponent(addressId)}`}
      className={`${buttonStyle('primary')} w-full justify-center`}
    >
      {label}
    </Link>
  );
}
