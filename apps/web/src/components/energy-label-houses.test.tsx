import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { EnergyLabelHouses } from './energy-label-houses';

const LE_CHATEAU = {
  diagnoses: 581,
  counts: [
    { label: 'A', count: 31 },
    { label: 'B', count: 160 },
    { label: 'C', count: 282 },
    { label: 'D', count: 75 },
    { label: 'E', count: 1 },
    { label: 'F', count: 32 },
    { label: 'G', count: 0 },
  ],
} as const;

const WITH_ZERO = {
  diagnoses: 485,
  counts: [
    { label: 'A', count: 0 },
    { label: 'D', count: 478 },
    { label: 'G', count: 7 },
  ],
} as const;

const column = (container: HTMLElement, label: string) =>
  container.querySelector<HTMLElement>(`[data-label=${label}]`);

describe('EnergyLabelHouses', () => {
  afterEach(cleanup);

  it('reads a list in place of the houses', () => {
    render(
      <EnergyLabelHouses
        energyLabels={{ ...LE_CHATEAU, counts: [...LE_CHATEAU.counts] }}
      />,
    );

    const items = within(screen.getByRole('list')).getAllByRole('listitem');

    expect(items.map((item) => item.textContent)).toEqual([
      'Étiquette A : 31 diagnostics, 5 %',
      'Étiquette B : 160 diagnostics, 28 %',
      'Étiquette C : 282 diagnostics, 49 %',
      'Étiquette D : 75 diagnostics, 13 %',
      'Étiquette E : 1 diagnostic, < 1 %',
      'Étiquette F : 32 diagnostics, 6 %',
      'Étiquette G : 0 diagnostic, 0 %',
    ]);
  });

  it('hides the drawing from screen readers', () => {
    const { container } = render(
      <EnergyLabelHouses
        energyLabels={{ ...LE_CHATEAU, counts: [...LE_CHATEAU.counts] }}
      />,
    );

    expect(
      container
        .querySelector('[data-drawing=label-houses]')
        ?.getAttribute('aria-hidden'),
    ).toBe('true');
  });

  it('draws a house per present label, the tallest at full height, each with at least 2 px of wall', () => {
    const { container } = render(
      <EnergyLabelHouses
        energyLabels={{ ...WITH_ZERO, counts: [...WITH_ZERO.counts] }}
      />,
    );
    const wall = (label: string) =>
      column(container, label)?.querySelector<HTMLElement>('[data-part=wall]');

    expect(wall('D')?.style.height).toBe('calc(var(--wall-full) * 1.0000)');
    expect(wall('G')?.style.height).toBe('calc(var(--wall-full) * 0.0146)');
    expect(wall('G')?.style.minHeight).toBe('2px');
    expect(column(container, 'G')?.querySelector('[data-part=roof]')).not.toBe(
      null,
    );
  });

  it('draws no house for an absent label, only 0 and its letter', () => {
    const { container } = render(
      <EnergyLabelHouses
        energyLabels={{ ...WITH_ZERO, counts: [...WITH_ZERO.counts] }}
      />,
    );

    for (const label of ['A', 'B', 'C', 'E', 'F']) {
      const absent = column(container, label);
      expect(absent?.textContent).toBe('0');
      expect(absent?.querySelector('[data-part=wall]')).toBe(null);
      expect(absent?.querySelector('[data-part=roof]')).toBe(null);
    }
    expect(column(container, 'D')?.textContent).toBe('478');
  });

  it('writes each letter under the houses', () => {
    const { container } = render(
      <EnergyLabelHouses
        energyLabels={{ ...WITH_ZERO, counts: [...WITH_ZERO.counts] }}
      />,
    );

    expect(container.querySelector('[data-part=letters]')?.textContent).toBe(
      'ABCDEFG',
    );
  });
});
