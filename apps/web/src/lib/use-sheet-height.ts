import { useState } from 'react';

const HEIGHTS = ['peek', 'half', 'full'] as const;

type SheetHeight = (typeof HEIGHTS)[number];

function nextHeight(height: SheetHeight): SheetHeight {
  return HEIGHTS[(HEIGHTS.indexOf(height) + 1) % HEIGHTS.length] ?? 'peek';
}

export function useSheetHeight(selectionKey: string | null) {
  const [height, setHeight] = useState<SheetHeight>('peek');
  const [shownKey, setShownKey] = useState(selectionKey);
  if (selectionKey !== shownKey) {
    setShownKey(selectionKey);
    if (selectionKey !== null && height === 'peek') setHeight('half');
  }
  const grow = (): void => setHeight(nextHeight);
  return { height, grow };
}
