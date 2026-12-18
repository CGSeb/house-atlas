import type { DwellingDiagnosis } from '@house-atlas/shared';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import {
  emptyDetails,
  florealDiagnosis,
} from '../../../../test/dwelling-fixtures';
import type { BlockSource } from '../_lib/sheet-sources';
import { DiagnosisBlock } from './diagnosis-block';

const source: BlockSource = {
  title: 'Source',
  name: 'DPE – ADEME',
  date: undefined,
  details: ['DPE – ADEME'],
};

const luan: DwellingDiagnosis = {
  scope: 'address',
  issuedOn: '2025-10-28',
  energyLabel: 'C',
  climateLabel: 'C',
  buildingType: 'appartement',
  livingArea: 64.2,
  isNew: false,
  othersAtAddress: 2,
  details: emptyDetails,
};

const pyrenees: DwellingDiagnosis = {
  scope: 'address',
  issuedOn: '2024-05-24',
  energyLabel: 'C',
  climateLabel: 'C',
  buildingType: 'appartement',
  livingArea: 43,
  isNew: true,
  othersAtAddress: 24,
  details: emptyDetails,
};

function show(diagnosis: DwellingDiagnosis | null, constructionYear = 2000) {
  render(
    <DiagnosisBlock
      diagnosis={diagnosis}
      constructionYear={constructionYear}
      rnbId={null}
      buildingDetails={null}
      source={source}
    />,
  );
  return screen.getByRole('region', { name: 'Énergie' });
}

function card(label: string): HTMLElement {
  const item = screen.getByText(label).closest('li');
  if (item === null) throw new Error(`No card ${label}`);
  return item;
}

const cardLabels = (): (string | null | undefined)[] =>
  screen
    .queryAllByRole('listitem')
    .map((item) => item.firstElementChild?.children[1]?.textContent);

const cardTexts = (): (string | null)[] =>
  screen.queryAllByRole('listitem').map(({ textContent }) => textContent);

const highlighted = (figure: HTMLElement): string | null | undefined =>
  within(figure).queryByText('◀ ce logement')?.parentElement?.firstChild
    ?.textContent;

describe('DiagnosisBlock', () => {
  afterEach(cleanup);

  it('shows the energy and climate scales with the label of the dwelling', () => {
    const block = show(florealDiagnosis);

    const energy = within(block).getByRole('figure', {
      name: 'Étiquette énergie : D, sur une échelle de A à G',
    });
    const climate = within(block).getByRole('figure', {
      name: 'Étiquette climat : D, sur une échelle de A à G',
    });
    expect(highlighted(energy)).toBe('D');
    expect(highlighted(climate)).toBe('D');
    expect(within(energy).getByText('Étiquette énergie')).toBeDefined();
    expect(within(climate).getByText('Étiquette climat')).toBeDefined();
    expect(
      ['A', 'B', 'C', 'D', 'E', 'F', 'G'].map(
        (letter) => within(energy).getByText(letter).style.width,
      ),
    ).toEqual(['34%', '45%', '56%', '67%', '78%', '89%', '100%']);
  });

  it('gives the facts of the diagnosis as cards under « Le diagnostic »', () => {
    show(florealDiagnosis);

    expect(screen.getAllByRole('heading', { level: 3 })[0]?.textContent).toBe(
      'Le diagnostic',
    );
    expect(cardTexts().slice(0, 4)).toEqual([
      'Date du DPEDPE du 18/04/2023',
      'Type de logementMaison',
      'Surface habitable79 m²',
      'Année de construction2000Indiquée par le DPE',
    ]);
  });

  it('marks no bar and says the label is missing when the diagnosis has none', () => {
    const block = show({ ...florealDiagnosis, energyLabel: null });

    const energy = within(block).getByRole('figure', {
      name: 'Étiquette énergie : non renseignée, sur une échelle de A à G',
    });
    expect(highlighted(energy)).toBeUndefined();
    expect(within(energy).getByText('Étiquette non renseignée')).toBeDefined();
    expect(
      highlighted(
        within(block).getByRole('figure', {
          name: 'Étiquette climat : D, sur une échelle de A à G',
        }),
      ),
    ).toBe('D');
  });

  it('says « Aucun DPE publié » in place of the scales and cards without a diagnosis', () => {
    const block = show(null);

    expect(within(block).getByText('Aucun DPE publié')).toBeDefined();
    expect(within(block).queryAllByRole('figure')).toEqual([]);
    expect(cardLabels()).toEqual([]);
  });

  it('counts the other diagnoses of the address on the date card', () => {
    show(luan, 2011);

    expect(card('Date du DPE').textContent).toBe(
      'Date du DPEDPE du 28/10/20252 autres DPE publiés à cette adresse',
    );
    expect(cardTexts().slice(1)).toEqual([
      'Type de logementAppartement',
      'Surface habitable64 m²',
      'Année de construction2011Indiquée par le DPE',
    ]);
  });

  it('says on the date card when the diagnosis comes from the building', () => {
    show({ ...florealDiagnosis, scope: 'building' });

    expect(card('Date du DPE').textContent).toBe(
      'Date du DPEDPE du 18/04/2023DPE du bâtiment : aucun DPE n’est publié pour cette adresse, celui-ci a été établi pour une autre adresse du même bâtiment.',
    );
  });

  it('names the diagnosis of a new dwelling on the date card', () => {
    show(pyrenees, 2024);

    expect(card('Date du DPE').textContent).toBe(
      'Date du DPEDPE de logement neuf du 24/05/202424 autres DPE publiés à cette adresse',
    );
  });

  it('says a missing type, area and year in their own words', () => {
    show({ ...florealDiagnosis, buildingType: null, livingArea: null });

    expect(cardTexts().slice(1, 3)).toEqual([
      'Type de logementType non renseigné',
      'Surface habitableSurface non renseignée',
    ]);
  });
});
