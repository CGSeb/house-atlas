'use client';

import { useRouter } from 'next/navigation';
import { SiteHeader } from '@/components/site-header';

export function SheetHeader() {
  const router = useRouter();
  return (
    <SiteHeader
      onSelectAddress={(suggestion) =>
        router.push(`/habitations/${encodeURIComponent(suggestion.id)}`)
      }
    />
  );
}
