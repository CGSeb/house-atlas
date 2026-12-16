'use client';

import dynamic from 'next/dynamic';

export const TerritoryBaseMap = dynamic(
  async () => (await import('./zone-base-map')).ZoneBaseMap,
  { ssr: false },
);
