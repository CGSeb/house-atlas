import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import type { LegendRow } from '@/lib/drawing-legends';
import { useLegendChoice } from '@/lib/use-legend-choice';
import { LegendBand } from './legend-band';
import { LegendButton } from './legend-button';
import { LegendList } from './legend-list';

const SERVICES: LegendRow[] = [
  {
    id: 'medecin',
    name: 'Médecin',
    value: '240 m',
    explanation: 'Le cabinet le plus proche.',
    color: 'var(--tone-health)',
    category: 'Santé',
  },
  {
    id: 'bus',
    name: 'Arrêt de bus Mapad',
    value: '230 m',
    explanation: 'Bus 72.',
    color: 'var(--tone-transport)',
    category: 'Transports',
  },
];

function OwnLegends({ rows }: { rows: readonly LegendRow[] }) {
  const legends = rows.map(({ id, name, value }) => ({ id, name, value }));
  const { selected, choose, announcement } = useLegendChoice(legends, 'bus');
  const chosen = rows.find(({ id }) => id === selected);
  return (
    <>
      {rows.map(({ id, name, value }) => (
        <LegendButton
          key={id}
          name={name}
          value={value}
          pressed={id === selected}
          onPress={() => choose(id)}
        />
      ))}
      {chosen !== undefined && <LegendBand {...chosen} />}
      <LegendList rows={rows} selected={selected} onChoose={choose} />
      <output>{announcement}</output>
    </>
  );
}

afterEach(cleanup);

describe('LegendList on its own', () => {
  it('lists rows in the given order, without numbers, with a category and a colour mark', () => {
    const { container } = render(
      <LegendList rows={SERVICES} selected="bus" onChoose={() => undefined} />,
    );
    expect(
      screen.getAllByRole('button').map((button) => button.textContent),
    ).toEqual(['Médecin Santé 240 m', 'Arrêt de bus Mapad Transports 230 m']);
    expect(
      [...container.querySelectorAll<HTMLElement>('span[aria-hidden]')].map(
        (mark) => mark.style.backgroundColor,
      ),
    ).toEqual(['var(--tone-health)', 'var(--tone-transport)']);
    expect(screen.getByText('Bus 72.')).toBeDefined();
    expect(screen.queryByText('Le cabinet le plus proche.')).toBeNull();
  });

  it('serves a component that places its own legends', () => {
    render(<OwnLegends rows={SERVICES} />);
    const [ownMedecin, listMedecin] = screen.getAllByRole('button', {
      name: /^Médecin/,
    });
    expect(ownMedecin?.getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(listMedecin ?? document.body);
    expect(ownMedecin?.getAttribute('aria-pressed')).toBe('true');
    expect(screen.getAllByText('Le cabinet le plus proche.')).toHaveLength(2);
    expect(screen.getByRole('status').textContent).toBe('Médecin : 240 m');
  });
});
