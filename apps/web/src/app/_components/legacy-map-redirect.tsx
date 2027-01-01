'use client';

import { useEffect } from 'react';
import { legacyMapUrl } from '@/lib/map-url';

export function LegacyMapRedirect() {
  useEffect(() => {
    const url = legacyMapUrl(window.location);
    if (url !== null) window.location.replace(url);
  }, []);
  return null;
}
