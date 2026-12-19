import { useState } from 'react';

interface ChoosableLegend {
  id: string;
  name: string;
  longName?: string;
  value: string;
}

export function useLegendChoice(
  legends: readonly ChoosableLegend[],
  openingId?: string,
) {
  const [chosenId, setChosenId] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const ids = legends.map(({ id }) => id);
  const opening =
    openingId !== undefined && ids.includes(openingId) ? openingId : ids[0];
  const selected =
    chosenId !== null && ids.includes(chosenId) ? chosenId : opening;

  const choose = (id: string): void => {
    const legend = legends.find((candidate) => candidate.id === id);
    if (legend === undefined || id === selected) return;
    setChosenId(id);
    setAnnouncement(`${legend.longName ?? legend.name} : ${legend.value}`);
  };

  return { selected, choose, announcement };
}
