import type { AddressSuggestion } from '@house-atlas/shared';
import { useRouter } from 'next/navigation';
import { useCallback } from 'react';

export function useOpenDwelling(): (suggestion: AddressSuggestion) => void {
  const router = useRouter();
  return useCallback(
    (suggestion) =>
      router.push(`/habitations/${encodeURIComponent(suggestion.id)}`),
    [router],
  );
}
