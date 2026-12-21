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
  followFirst = false,
) {
  const ids = legends.map(({ id }) => id);
  const opening =
    openingId !== undefined && ids.includes(openingId) ? openingId : ids[0];
  const [pinned] = useState(opening);
  const [userChoice, setUserChoice] = useState<string | undefined>(undefined);
  const [announcement, setAnnouncement] = useState('');
  const selected =
    userChoice !== undefined && ids.includes(userChoice)
      ? userChoice
      : followFirst
        ? ids[0]
        : pinned !== undefined && ids.includes(pinned)
          ? pinned
          : ids[0];

  const choose = (id: string): void => {
    const legend = legends.find((candidate) => candidate.id === id);
    if (legend === undefined) return;
    setUserChoice(id);
    if (id === selected) return;
    setAnnouncement(`${legend.longName ?? legend.name} : ${legend.value}`);
  };

  return { selected, choose, announcement };
}
