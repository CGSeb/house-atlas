import type { Building } from '@house-atlas/shared';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { labelColors } from '@/lib/energy-labels';
import { BuildingPanel } from './building-panel';

const address = (number: number, label?: string) => ({
  id: `31044_0329_000${number}`,
  label: label ?? `${number} Rue Floréal, 31130 Balma`,
  rnbId: '1K3ZEF251TEQ',
  longitude: 1.4956,
  latitude: 43.6143,
});

const house: Building = {
  rnbId: '1K3ZEF251TEQ',
  energyLabel: 'D',
  constructionYear: 2000,
  height: 3.3,
  levelCount: 1,
  diagnosisDate: '2023-04-18',
  usage: 'individualHousing',
  addresses: [address(14)],
};

function showBuilding(building: Partial<Building>): HTMLElement {
  render(
    <BuildingPanel
      selection={{ status: 'ready', building: { ...house, ...building } }}
      onClose={() => undefined}
    />,
  );
  return screen.getByRole('region', { name: 'Bâtiment sélectionné' });
}

const text = (element: HTMLElement): string =>
  (element.textContent ?? '').replace(/\s/g, ' ');

function expectInOrder(element: HTMLElement, parts: string[]): void {
  const all = text(element);
  const positions = parts.map((part) => all.indexOf(part));
  expect(positions.every((position) => position >= 0)).toBe(true);
  expect(positions).toEqual([...positions].sort((a, b) => a - b));
}

describe('BuildingPanel kinds', () => {
  afterEach(cleanup);

  it('shows a house in reading order, from its kind to the button that opens it', () => {
    const panel = showBuilding({});
    expect(
      within(panel).getByRole('heading', { name: '14 Rue Floréal' }),
    ).toBeTruthy();
    expectInOrder(panel, [
      'La maison',
      '14 Rue Floréal',
      'Étiquette D',
      "Pour l'énergie, sur une échelle de A à G. Diagnostic du 18/04/2023.",
      'Construction2000',
      'Hauteurenviron 3 m',
      'Source : DPE (ADEME), BDNB (CSTB)',
      'Ouvrir la maison',
    ]);
    expect(
      within(panel)
        .getByRole('link', { name: 'Ouvrir la maison' })
        .getAttribute('href'),
    ).toBe('/habitations/31044_0329_00014');
    expect(within(panel).queryByText('Identifiant RNB')).toBeNull();
    expect(text(panel)).not.toContain('1K3ZEF251TEQ');
    expect(text(panel)).not.toContain('31130');
  });

  it('draws the label on its own color', () => {
    showBuilding({});
    const label = screen.getByText('Étiquette D');
    const colors = labelColors('D', 'energy');
    expect(label.style.backgroundColor).toBe(
      normalizedColor(colors?.background ?? 'unknown'),
    );
    expect(label.style.color).toBe(normalizedColor(colors?.text ?? 'unknown'));
  });

  it.each([
    ['a block of flats', { usage: 'collectiveHousing' as const }],
    ['a building of unknown usage', { usage: null }],
    ['a tertiary building', { usage: 'tertiary' as const }],
  ])(
    'calls %s with one address « Le bâtiment » and opens its sheet',
    (_, building) => {
      const panel = showBuilding(building);
      expect(within(panel).getByText('Le bâtiment')).toBeTruthy();
      expect(within(panel).queryByText('La maison')).toBeNull();
      expect(
        within(panel)
          .getByRole('link', { name: 'Ouvrir la fiche' })
          .getAttribute('href'),
      ).toBe('/habitations/31044_0329_00014');
    },
  );

  it('calls a house with several addresses « Le bâtiment » and counts its other addresses', () => {
    const panel = showBuilding({
      addresses: [address(14), address(16), address(18), address(20)],
    });
    expect(
      within(panel).getByRole('heading', {
        name: '14 Rue Floréal (+3 adresses)',
      }),
    ).toBeTruthy();
    expect(within(panel).getByText('Le bâtiment')).toBeTruthy();
    expect(
      within(panel).getByRole('link', { name: 'Ouvrir la fiche' }),
    ).toBeTruthy();
  });

  it('says « +1 adresse » for a single other address', () => {
    const panel = showBuilding({ addresses: [address(14), address(16)] });
    expect(
      within(panel).getByRole('heading', {
        name: '14 Rue Floréal (+1 adresse)',
      }),
    ).toBeTruthy();
  });

  it('keeps a label without postcode and commune whole', () => {
    const panel = showBuilding({
      addresses: [address(14, 'Lieu-dit Le Bourg')],
    });
    expect(
      within(panel).getByRole('heading', { name: 'Lieu-dit Le Bourg' }),
    ).toBeTruthy();
  });

  it('gives a building without address its national identifier, and neither sheet nor button', () => {
    const panel = showBuilding({ addresses: [] });
    expect(
      within(panel).getByRole('heading', { name: 'Aucune adresse' }),
    ).toBeTruthy();
    expect(within(panel).getByText('Le bâtiment')).toBeTruthy();
    expect(text(panel)).toContain('Identifiant RNB1K3ZEF251TEQ');
    expect(within(panel).queryByRole('link')).toBeNull();
  });

  it('says when the diagnosis has no date', () => {
    showBuilding({ diagnosisDate: null });
    expect(
      screen.getByText(
        "Pour l'énergie, sur une échelle de A à G. Diagnostic non daté.",
      ),
    ).toBeTruthy();
  });

  it('says « Aucun DPE publié » on off-white without a diagnosis', () => {
    const panel = showBuilding({ energyLabel: null, diagnosisDate: null });
    expectInOrder(panel, [
      'Aucun DPE publié',
      'Le bâtiment est blanc cassé sur la carte.',
      'Construction',
    ]);
    const headline = screen.getByText('Aucun DPE publié');
    expect(headline.className).toContain('border-border');
    expect(headline.style.backgroundColor).toBe(normalizedColor('#fbf7ef'));
    expect(text(panel)).not.toContain('Pour l');
  });

  it.each([
    [
      { status: 'loading' as const, rnbId: '1K3ZEF251TEQ' },
      'Chargement du bâtiment…',
    ],
    [
      { status: 'error' as const, rnbId: '1K3ZEF251TEQ' },
      'Les informations de ce bâtiment sont indisponibles pour le moment.',
    ],
  ])('names the building « Bâtiment » while %o', (selection, message) => {
    render(<BuildingPanel selection={selection} onClose={() => undefined} />);
    const panel = screen.getByRole('region', { name: 'Bâtiment sélectionné' });
    expect(within(panel).getByText('Le bâtiment')).toBeTruthy();
    expect(
      within(panel).getByRole('heading', { name: 'Bâtiment' }),
    ).toBeTruthy();
    expect(within(panel).getByText(message)).toBeTruthy();
    expect(text(panel)).not.toContain('1K3ZEF251TEQ');
  });
});

function normalizedColor(color: string): string {
  const probe = document.createElement('p');
  probe.style.backgroundColor = color;
  return probe.style.backgroundColor;
}
