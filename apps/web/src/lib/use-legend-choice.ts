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
  const ids = legends.map(({ id }) => id);
  const opening =
    openingId !== undefined && ids.includes(openingId) ? openingId : ids[0];
  const [chosenId, setChosenId] = useState(opening);
  const [announcement, setAnnouncement] = useState('');
  const selected =
    chosenId !== undefined && ids.includes(chosenId) ? chosenId : opening;

  const choose = (id: string): void => {
    const legend = legends.find((candidate) => candidate.id === id);
    if (legend === undefined) return;
    setChosenId(id);
    if (id === selected) return;
    setAnnouncement(`${legend.longName ?? legend.name} : ${legend.value}`);
  };

  return { selected, choose, announcement };
}
