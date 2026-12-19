import type { DwellingDiagnosis } from '@house-atlas/shared';
import { cleanup, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import {
  emptyDetails,
  florealDiagnosis,
} from '../../../../test/dwelling-fixtures';
import {
  CLOSING_GROUPS,
  ELECTRICITY_GROUP,
  energyGroup,
  energyGroups,
  energyRows,
} from '../../../../test/sheet-reading';
import {
  follows,
  marked,
  originNote,
  scale,
  showEnergy,
} from '../../../../test/energy-block-reading';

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

const WITH_COST =
  'Consommation en énergie primaire et coût pour un usage standard : chauffage, eau chaude, climatisation, éclairage et ventilation.';

const PER_SQUARE_METER_ONLY =
  'Consommation en énergie primaire pour un usage standard : chauffage, eau chaude, climatisation, éclairage et ventilation.';

const ABOUT_THE_DPE =
  'Le DPE estime la consommation d’énergie d’un logement (étiquette énergie) et ses émissions de gaz à effet de serre (étiquette climat), de A, la meilleure, à G.';

const markedLetter = (figure: HTMLElement): string | null | undefined =>
  within(figure).queryByText(/^◀/)?.parentElement?.firstChild?.textContent;

const cards = (title: string): (string | null)[] =>
  within(energyGroup(title))
    .queryAllByRole('listitem')
    .map(({ textContent }) => textContent);

describe('DiagnosisBlock', () => {
  afterEach(cleanup);

  it('lays a complete house DPE out in scales, diagnosis rows and consumption rows', () => {
    showEnergy(florealDiagnosis);

    const energy = scale(/^Étiquette énergie : D/);
    expect(markedLetter(energy)).toBe('D');
    expect(marked(energy)).toBe('◀ cette maison');
    expect(marked(scale(/^Étiquette climat : D/))).toBe('◀ cette maison');
    expect(
      within(energy).getByText('Logement économe en haut, énergivore en bas.'),
    ).toBeDefined();
    expect(energyGroups()).toEqual([
      'Le diagnostic',
      'Ce que la maison consomme',
      ...CLOSING_GROUPS,
    ]);
    expect(energyRows('Le diagnostic')).toEqual([
      'DateDPE du 18/04/2023',
      'Type de logementMaison',
      'Surface habitable79 m²',
      'Année de construction, selon le DPE2000',
    ]);
    expect(energyRows('Ce que la maison consomme')).toEqual([
      'Consommation estimée187 kWh/m²/an',
      'Coût annuel estiméEnviron 1 520 € par an',
      'Confort d’étéMoyenSelon l’isolation, l’inertie et les protections solaires',
      'ClimatisationNon',
      'Isolation de l’ensembleMoyenne',
    ]);
    expect(
      within(energyGroup('Ce que la maison consomme')).getByText(WITH_COST),
    ).toBeDefined();
    expect(originNote()).toBeUndefined();
  });

  it('reads each value with its label', () => {
    showEnergy(florealDiagnosis);

    expect(
      screen.getByRole('definition', { name: 'Coût annuel estimé' })
        .textContent,
    ).toBe('Environ 1 520 € par an');
    expect(
      screen.getByRole('definition', { name: 'Surface habitable' }).textContent,
    ).toBe('79 m²');
  });

  it('says what the DPE estimates in small under the columns, before the cards', () => {
    showEnergy(florealDiagnosis);

    const sentence = screen.getByText(ABOUT_THE_DPE);
    expect(sentence.className).toContain('text-xs');
    expect(follows(sentence, energyGroup('Ce que la maison consomme'))).toBe(
      true,
    );
    expect(follows(energyGroup('Isolation'), sentence)).toBe(true);
  });

  it('keeps the wall, heating, hot water and ventilation cards under the rows', () => {
    showEnergy(florealDiagnosis);

    expect(cards('Isolation')).toEqual([
      'MursInsuffisante',
      'ToitTrès bonne',
      'Plancher basMoyenne',
      'FenêtresBonne',
    ]);
    expect(cards('Chauffage et ventilation')).toEqual([
      'ChauffageGaz',
      'Eau chaudeGaz',
      'VentilationVMC simple flux',
    ]);
  });

  it('says « Non renseigné » or « Non renseignée » for every value an almost empty DPE lacks', () => {
    const block = showEnergy(
      {
        ...florealDiagnosis,
        energyLabel: null,
        buildingType: null,
        livingArea: null,
        details: emptyDetails,
      },
      { constructionYear: null },
    );

    expect(
      within(scale(/^Étiquette énergie : non renseignée/)).getByText(
        'Étiquette non renseignée',
      ),
    ).toBeDefined();
    expect(energyRows('Le diagnostic')).toEqual([
      'DateDPE du 18/04/2023',
      'Type de logementNon renseigné',
      'Surface habitableNon renseignée',
      'Année de construction, selon le DPENon renseignée',
    ]);
    expect(energyRows('Ce que le logement consomme')).toEqual([
      'Consommation estiméeNon renseignée',
      'Coût annuel estiméNon renseigné',
      'Confort d’étéNon renseigné',
      'ClimatisationNon renseignée',
      'Isolation de l’ensembleNon renseignée',
    ]);
    expect(cards('Isolation')).toEqual([
      'MursNon renseignée',
      'ToitNon renseignée',
      'Plancher basNon renseignée',
      'FenêtresNon renseignée',
    ]);
    expect(cards('Chauffage et ventilation')).toEqual([
      'ChauffageNon renseigné',
      'Eau chaudeNon renseigné',
      'VentilationNon renseignée',
    ]);
    expect(block.textContent).not.toContain('par ce DPE');
  });

  it('says on the date row when the DPE comes from the building', () => {
    showEnergy({ ...florealDiagnosis, scope: 'building' });

    expect(energyRows('Le diagnostic')[0]).toBe(
      'DateDPE du 18/04/2023DPE du bâtiment : aucun DPE n’est publié pour cette adresse, celui-ci a été établi pour une autre adresse du même bâtiment.',
    );
  });

  it('names the DPE of a new dwelling and counts the other DPE of the address', () => {
    showEnergy(pyrenees, { constructionYear: 2024 });

    expect(marked(scale(/^Étiquette énergie : C/))).toBe('◀ ce logement');
    expect(energyRows('Le diagnostic')).toEqual([
      'DateDPE de logement neuf du 24/05/2024',
      'Type de logementAppartement',
      'Surface habitable43 m²',
      'Année de construction, selon le DPE2024',
      'Autres DPE à cette adresse24',
    ]);
    expect(energyGroups()[1]).toBe('Ce que le logement consomme');
  });

  it('says « non daté » for a DPE without a date', () => {
    showEnergy({ ...florealDiagnosis, issuedOn: null });

    expect(energyRows('Le diagnostic')[0]).toBe('DateDPE non daté');
  });

  it('marks « cet immeuble » for a DPE shown of a whole building, without its cost', () => {
    showEnergy({ ...florealDiagnosis, buildingType: 'immeuble' });

    expect(marked(scale(/^Étiquette énergie : D/))).toBe('◀ cet immeuble');
    expect(energyGroups()[1]).toBe('Ce que l’immeuble consomme');
    expect(originNote()).toBeUndefined();
    expect(energyRows('Ce que l’immeuble consomme')[1]).toBe(
      'Coût annuel estiméNon estimé pour un immeuble entier',
    );
    const consumption = energyGroup('Ce que l’immeuble consomme');
    expect(within(consumption).getByText(PER_SQUARE_METER_ONLY)).toBeDefined();
    expect(within(consumption).queryByText(WITH_COST)).toBeNull();
  });

  it('says « Aucun DPE publié » then the electricity without a DPE', () => {
    const block = showEnergy(null);

    expect(within(block).getByText('Aucun DPE publié')).toBeDefined();
    expect(within(block).queryAllByRole('figure')).toEqual([]);
    expect(within(block).queryAllByRole('definition')).toEqual([]);
    expect(within(block).queryByText(ABOUT_THE_DPE)).toBeNull();
    expect(energyGroups()).toEqual([ELECTRICITY_GROUP]);
  });
});
