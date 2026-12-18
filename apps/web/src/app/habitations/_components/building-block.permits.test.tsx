import { cleanup, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import {
  PARCEL_NOTE,
  SCOPE_NOTE,
  TITLE,
  bare,
  cardTexts,
  complete,
  group,
  onlyCard,
  permitCards,
  show,
} from '../../../../test/permit-reading';

describe('BuildingBlock permits', () => {
  afterEach(cleanup);

  it('ends the block with a complete building permit, every line in order', () => {
    show([complete]);

    const headings = screen.getAllByRole('heading', { level: 3 });
    expect(headings.at(-1)?.textContent).toBe(TITLE);
    expect(headings.at(-2)?.textContent).toBe('Logements sociaux');
    expect(headings.at(-1)?.classList.contains('text-tone-building')).toBe(
      true,
    );
    expect(cardTexts(permitCards()[0])).toEqual([
      'Permis de construire',
      'Accordé le 09/10/2020',
      'Nouvelle construction · 12 logements créés · 169 m² d’habitation créés · 460 m² de locaux non résidentiels créés',
      'Travaux déclarés terminés',
      'N° PC 031 044 20 C0039',
      'Rattaché par l’adresse, à vérifier',
    ]);
  });

  it.each([
    ['priorDeclaration', 'Déclaration préalable', 'Acceptée le 09/10/2020'],
    ['demolition', 'Permis de démolir', 'Accordé le 09/10/2020'],
    ['development', 'Permis d’aménager', 'Accordé le 09/10/2020'],
  ] as const)('labels a %s', (kind, label, value) => {
    expect(onlyCard({ ...bare, kind }).slice(0, 2)).toEqual([label, value]);
  });

  it('draws one icon per kind', () => {
    show(
      (
        ['building', 'priorDeclaration', 'demolition', 'development'] as const
      ).map((kind) => ({ ...bare, kind })),
    );

    const icons = permitCards().map(
      (item) => item.querySelector('svg')?.getAttribute('class') ?? '',
    );
    expect(icons.map((icon) => icon.match(/lucide-([a-z-]+)/)?.[1])).toEqual([
      'hard-hat',
      'file-check',
      'hammer',
      'land-plot',
    ]);
  });

  it.each([
    ['newConstruction', 'Nouvelle construction'],
    ['extension', 'Extension'],
    ['transformation', 'Transformation'],
    ['transformationWithExtension', 'Transformation avec extension'],
    ['transformationWithReduction', 'Transformation avec réduction de surface'],
    ['reduction', 'Réduction de surface'],
    ['worksOnExisting', 'Travaux sur l’existant'],
  ] as const)('names the %s nature', (nature, label) => {
    expect(onlyCard({ ...bare, nature })[2]).toBe(label);
  });

  it.each([
    ['completed', 'Travaux déclarés terminés'],
    ['started', 'Travaux déclarés commencés'],
    ['authorized', 'Pas de travaux déclarés'],
  ] as const)('says the %s progress', (progress, label) => {
    expect(onlyCard({ ...bare, progress })[2]).toBe(label);
  });

  it('gives no progress line for an unknown progress', () => {
    expect(onlyCard(bare)).toEqual([
      'Permis de construire',
      'Accordé le 09/10/2020',
      'N° PC 031 044 20 C0039',
    ]);
  });

  it.each(['demolition', 'priorDeclaration'] as const)(
    'gives no progress line for an authorized %s',
    (kind) => {
      const texts = onlyCard({ ...bare, kind, progress: 'authorized' });
      expect(texts).toHaveLength(3);
      expect(texts.join(' ')).not.toMatch(/travaux/i);
    },
  );

  it('shows a demolition permit with neither project nor date', () => {
    expect(
      onlyCard({
        ...bare,
        number: 'PD03104418C0001',
        kind: 'demolition',
        authorizedOn: null,
      }),
    ).toEqual([
      'Permis de démolir',
      'Accordé, date non renseignée',
      'N° PD 031 044 18 C0001',
    ]);
    expect(
      onlyCard({ ...bare, kind: 'priorDeclaration', authorizedOn: null })[1],
    ).toBe('Acceptée, date non renseignée');
  });

  it('counts one dwelling, then several, and a large area', () => {
    expect(onlyCard({ ...bare, createdDwellings: 1 })[2]).toBe(
      '1 logement créé',
    );
    expect(
      onlyCard({ ...bare, createdDwellings: 3, createdHousingArea: 1250 })[2],
    ).toBe('3 logements créés · 1 250 m² d’habitation créés');
  });

  it('writes 1 m² created in the singular', () => {
    expect(
      onlyCard({ ...bare, createdHousingArea: 1, createdPremisesArea: 1 })[2],
    ).toBe('1 m² d’habitation créé · 1 m² de locaux non résidentiels créé');
  });

  it('shows a surface reduction that also creates surface', () => {
    expect(
      onlyCard({ ...bare, nature: 'reduction', createdPremisesArea: 40 })[2],
    ).toBe('Réduction de surface · 40 m² de locaux non résidentiels créés');
  });

  it('says an address link, in the masculine then the feminine', () => {
    expect(onlyCard({ ...bare, link: 'address' }).at(-1)).toBe(
      'Rattaché par l’adresse, à vérifier',
    );
    expect(
      onlyCard({ ...bare, kind: 'priorDeclaration', link: 'address' }).at(-1),
    ).toBe('Rattachée par l’adresse, à vérifier');
  });

  it('keeps a number of another length uncut', () => {
    expect(onlyCard({ ...bare, number: 'PC0310442' }).at(-1)).toBe(
      'N° PC0310442',
    );
  });

  it('shows the parcel and scope notes in muted text, one per paragraph', () => {
    show([complete]);

    for (const note of [PARCEL_NOTE, SCOPE_NOTE]) {
      const paragraph = within(group()).getByText(note);
      expect(paragraph.tagName).toBe('P');
      expect(paragraph.className).toContain('text-muted');
    }
  });
});
