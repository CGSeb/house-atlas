'use client';

import { SiteHeader } from '@/components/site-header';
import { useOpenDwelling } from '@/lib/use-open-dwelling';

export function SearchHeader() {
  return <SiteHeader onSelectAddress={useOpenDwelling()} />;
}
