import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import {
  florealDwelling,
  withoutDiagnosis,
} from '../../../../test/dwelling-fixtures';
import { blockSource } from '../_lib/sheet-sources';
import { ReferencesBlock } from './references-block';

const source = blockSource(florealDwelling.retrievedOn, 'references');

describe('ReferencesBlock', () => {
  afterEach(cleanup);

  it.each([
    ['activity', 'zone d’activités'],
    ['various', 'grande zone peu habitée'],
  ] as const)('presents an IRIS zone of kind %s as such', (kind, text) => {
    render(
      <ReferencesBlock
        dwelling={{
          ...florealDwelling,
          iris: { code: '310440107', name: 'Zone', kind, commune: 'Balma' },
        }}
        source={source}
      />,
    );

    expect(
      screen.getByRole('cell', { name: 'Zone, Balma, 310440107' }),
    ).toBeDefined();
    const explanation = screen.getByText(/^Un IRIS est/);
    const variant = screen.getByText(text, { exact: false });
    expect(variant.tagName).toBe('P');
    expect(explanation.nextElementSibling).toBe(variant);
  });

  it('presents a commune without IRIS subdivisions by its name and code', () => {
    render(<ReferencesBlock dwelling={withoutDiagnosis} source={source} />);

    expect(
      screen.getByRole('cell', { name: 'Pechbusque, 314110000' }),
    ).toBeDefined();
    const explanation = screen.getByText(/^Un IRIS est/);
    const variant = screen.getByText(
      /^Pechbusque n’est pas découpée en quartiers IRIS/,
    );
    expect(explanation.nextElementSibling).toBe(variant);
  });

  it('lists every parcel in order and omits the variant for an unknown IRIS kind', () => {
    render(
      <ReferencesBlock
        dwelling={{
          ...florealDwelling,
          iris: {
            code: '310440104',
            name: 'Le Château',
            kind: null,
            commune: 'Balma',
          },
          parcels: [
            { id: '31044000CB0555', area: null },
            { id: 'unusual', area: 20 },
            { id: 'other', area: null },
          ],
        }}
        source={source}
      />,
    );

    const parcels = screen.getAllByRole('row', { name: /^Parcelle / });
    expect(
      parcels.map((row) => within(row).getByRole('rowheader').textContent),
    ).toEqual(['Parcelle', 'Parcelle', 'Parcelle']);
    expect(
      parcels.map((row) =>
        within(row)
          .getAllByRole('cell')
          .map((cell) => cell.textContent),
      ),
    ).toEqual([
      ['Section CB, n° 55531044000CB0555', 'Cadastre (Etalab)'],
      ['unusual, 20 m²', 'Cadastre (Etalab)'],
      ['other', 'Cadastre (Etalab)'],
    ]);
    expect(
      screen.getByRole('cell', { name: 'Le Château, Balma, 310440104' }),
    ).toBeDefined();
    const explanation = screen.getByText(/^Un IRIS est/);
    expect(explanation.nextElementSibling).toBeNull();
  });
});
