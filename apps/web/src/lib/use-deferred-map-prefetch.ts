'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useRef } from 'react';
import { MAP_PATH } from '@/lib/map-url';

interface DeferredMapPrefetch {
  prefetch: boolean | null;
  onMouseEnter: () => void;
  onFocus: () => void;
  onTouchStart: () => void;
}

export function useDeferredMapPrefetch(defer: boolean): DeferredMapPrefetch {
  const router = useRouter();
  const prepared = useRef(false);

  const prepare = useCallback(() => {
    if (!defer || prepared.current) return;
    prepared.current = true;
    router.prefetch(MAP_PATH);
  }, [defer, router]);

  return {
    prefetch: defer ? false : null,
    onMouseEnter: prepare,
    onFocus: prepare,
    onTouchStart: prepare,
  };
}
