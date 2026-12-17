import {
  type CodedColumns,
  type Nomenclature,
  coded,
  unknownValuesQuery,
} from './nomenclature.ts';

const BOOLEAN: Nomenclature = {
  codes: { '1': 'true', '0': 'false' },
  blanks: [],
  unknown: null,
};

const MINOR_GEOTHERMAL: Nomenclature = {
  codes: {
    éligible: 'eligible',
    'éligible avec avis expert': 'expertOpinion',
    'non éligible': 'ineligible',
  },
  blanks: [],
  unknown: null,
};

const AQUIFER_POTENTIAL: Nomenclature = {
  codes: {
    'très fort': 'veryHigh',
    fort: 'high',
    moyen: 'medium',
    faible: 'low',
    'très faible': 'veryLow',
    'absence de potentiel': 'none',
    aléatoire: 'random',
    'non connu précisément': 'unknown',
    'zones non étudiées': 'unstudied',
  },
  blanks: [],
  unknown: null,
};

const STORED: Readonly<Record<string, [string, Nomenclature]>> = {
  batenr_favorabilite_solaire_thermique: ['solar_thermal_favourable', BOOLEAN],
  batenr_favorabilite_geothermie_sonde: [
    'probe_geothermal_favourable',
    BOOLEAN,
  ],
  batenr_eligibilite_gmi_sonde_200: [
    'probe_minor_geothermal',
    MINOR_GEOTHERMAL,
  ],
  batenr_favorabilite_geothermie_nappe: [
    'aquifer_geothermal_favourable',
    BOOLEAN,
  ],
  batenr_eligibilite_gmi_nappe_200: [
    'aquifer_minor_geothermal',
    MINOR_GEOTHERMAL,
  ],
  batenr_potentiel_geothermique_nappe: [
    'aquifer_geothermal_potential',
    AQUIFER_POTENTIAL,
  ],
  batenr_potentiel_implantation_puits_nappe: ['aquifer_well_space', BOOLEAN],
};

const RENEWABLE_COLUMNS: CodedColumns = Object.fromEntries(
  Object.entries(STORED).map(([column, [, nomenclature]]) => [
    column,
    nomenclature,
  ]),
);

export const renewableSelect = (alias: string): string =>
  Object.entries(STORED)
    .map(([column, [stored, nomenclature]]) => {
      const value = coded(`${alias}.${column}`, nomenclature);
      return nomenclature === BOOLEAN
        ? `CAST(${value} AS BOOLEAN) AS ${stored}`
        : `${value} AS ${stored}`;
    })
    .join(',\n    ');

export const renewableWarnings = (rows: string): string =>
  unknownValuesQuery('bdnb', rows, RENEWABLE_COLUMNS);
