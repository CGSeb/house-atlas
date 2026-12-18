import { z } from 'zod';
import { AddressSuggestionSchema } from './address-search.js';
import { IrisKindSchema } from './neighbourhood.js';
import { DwellingInternetSchema } from './internet.js';
import { DwellingPermitSchema } from './permit.js';

/** Params of GET /dwellings/:addressId: a national address identifier (BAN). */
export const DwellingParamsSchema = z.object({
  addressId: z.string().regex(/^[0-9A-Za-z_]{1,64}$/),
});

export type DwellingParams = z.infer<typeof DwellingParamsSchema>;

export const INSULATION_QUALITIES = [
  'insufficient',
  'average',
  'good',
  'veryGood',
] as const;

export const DIAGNOSIS_ENERGIES = [
  'electricity',
  'gas',
  'heatNetwork',
  'wood',
  'fuelOil',
  'lpg',
  'other',
] as const;

export const HEATING_SYSTEMS = ['individual', 'collective', 'mixed'] as const;

export const VENTILATIONS = [
  'mechanicalSingleFlow',
  'mechanicalDoubleFlow',
  'hybrid',
  'naturalDuct',
  'airVents',
  'windowsOnly',
  'other',
] as const;

export const SUMMER_COMFORTS = ['insufficient', 'average', 'good'] as const;

const InsulationQualitySchema = z.enum(INSULATION_QUALITIES).nullable();

const DiagnosisEnergySchema = z.enum(DIAGNOSIS_ENERGIES).nullable();

const DiagnosisDetailsSchema = z.object({
  insulation: z.object({
    overall: InsulationQualitySchema,
    walls: InsulationQualitySchema,
    roof: InsulationQualitySchema,
    floor: InsulationQualitySchema,
    windows: InsulationQualitySchema,
  }),
  heating: z.object({
    energy: DiagnosisEnergySchema,
    system: z.enum(HEATING_SYSTEMS).nullable(),
  }),
  hotWaterEnergy: DiagnosisEnergySchema,
  ventilation: z.enum(VENTILATIONS).nullable(),
  airConditioning: z.boolean().nullable(),
  summerComfort: z.enum(SUMMER_COMFORTS).nullable(),
  primaryEnergyPerSquareMeter: z.number().int().nonnegative().nullable(),
  annualCost: z.number().int().positive().nullable(),
});

export type DiagnosisDetails = z.infer<typeof DiagnosisDetailsSchema>;

/**
 * The energy diagnosis (DPE) shown for an address: its latest one, else the
 * latest one of its building (`scope: 'building'`). Any field may be missing
 * from the source.
 */
const DwellingDiagnosisSchema = z.object({
  scope: z.enum(['address', 'building']),
  issuedOn: z.iso.date().nullable(),
  energyLabel: z.string().nullable(),
  climateLabel: z.string().nullable(),
  buildingType: z.string().nullable(),
  livingArea: z.number().nonnegative().nullable(),
  isNew: z.boolean(),
  /** How many other diagnoses are published for the address itself. */
  othersAtAddress: z.number().int().nonnegative(),
  details: DiagnosisDetailsSchema,
});

export type DwellingDiagnosis = z.infer<typeof DwellingDiagnosisSchema>;

const LabelCountsSchema = z.object({
  A: z.number().int().nonnegative(),
  B: z.number().int().nonnegative(),
  C: z.number().int().nonnegative(),
  D: z.number().int().nonnegative(),
  E: z.number().int().nonnegative(),
  F: z.number().int().nonnegative(),
  G: z.number().int().nonnegative(),
});

const DwellingCollectiveSchema = z.object({
  buildingDiagnosis: z
    .object({
      issuedOn: z.iso.date().nullable(),
      energyLabel: z.string().nullable(),
      climateLabel: z.string().nullable(),
      details: DiagnosisDetailsSchema,
    })
    .nullable(),
  apartmentAreas: z
    .object({
      min: z.number().int().nonnegative(),
      max: z.number().int().nonnegative(),
      count: z.number().int().positive(),
    })
    .nullable(),
  apartmentLabels: z.object({
    total: z.number().int().nonnegative(),
    energy: LabelCountsSchema,
    climate: LabelCountsSchema,
  }),
  latestApartmentDiagnosis: z
    .object({
      issuedOn: z.iso.date().nullable(),
      energyLabel: z.string().nullable(),
      climateLabel: z.string().nullable(),
      livingArea: z.number().nonnegative().nullable(),
      isNew: z.boolean(),
      scope: z.enum(['address', 'building']),
      details: DiagnosisDetailsSchema,
    })
    .nullable(),
});

export type DwellingCollective = z.infer<typeof DwellingCollectiveSchema>;

/** A cadastral parcel of an address; its area is null when the cadastre extract does not hold it. */
const DwellingParcelSchema = z.object({
  id: z.string(),
  area: z.number().int().nullable(),
});

export type DwellingParcel = z.infer<typeof DwellingParcelSchema>;

/**
 * The IRIS zone, the Insee neighbourhood, an address lies in. Its kind tells a
 * housing zone from an activity zone, a large sparsely inhabited one, or a
 * commune Insee does not split; null for a type Insee does not define.
 */
const DwellingIrisSchema = z.object({
  code: z.string(),
  name: z.string(),
  kind: IrisKindSchema,
  commune: z.string(),
});

export type DwellingIris = z.infer<typeof DwellingIrisSchema>;

const BUILDING_USAGES = [
  'individualHousing',
  'collectiveHousing',
  'tertiary',
  'industrial',
  'outbuilding',
] as const;

const WALL_MATERIALS = [
  'agglomerate',
  'concrete',
  'wood',
  'brick',
  'millstone',
  'stone',
  'other',
] as const;

const ROOF_MATERIALS = [
  'slate',
  'concrete',
  'tile',
  'zincAluminium',
  'other',
] as const;

export const MINOR_GEOTHERMAL_ELIGIBILITIES = [
  'eligible',
  'expertOpinion',
  'ineligible',
] as const;

export const AQUIFER_POTENTIALS = [
  'veryHigh',
  'high',
  'medium',
  'low',
  'veryLow',
  'none',
  'random',
  'unknown',
  'unstudied',
] as const;

const RenewableVerdictSchema = z
  .enum(['favourable', 'unfavourable'])
  .nullable();

const MinorGeothermalSchema = z.enum(MINOR_GEOTHERMAL_ELIGIBILITIES).nullable();

const RenewablePotentialSchema = z.object({
  solarThermal: z.object({ verdict: RenewableVerdictSchema }),
  probeGeothermal: z.object({
    verdict: RenewableVerdictSchema,
    minorGeothermal: MinorGeothermalSchema,
  }),
  aquiferGeothermal: z.object({
    verdict: z.enum(['favourable', 'unfavourable', 'unknown']).nullable(),
    minorGeothermal: MinorGeothermalSchema,
    potential: z.enum(AQUIFER_POTENTIALS).nullable(),
    wellSpace: z.boolean().nullable(),
  }),
});

export type RenewablePotential = z.infer<typeof RenewablePotentialSchema>;

const BuildingElectricitySchema = z.object({
  years: z.array(
    z.object({
      year: z.number().int(),
      meterCount: z.number().int().positive(),
      perDwelling: z.number().nonnegative(),
    }),
  ),
  diagnosisEstimate: z
    .object({
      perDwelling: z.number().nonnegative(),
      diagnosisCount: z.number().int().positive(),
    })
    .nullable(),
});

export type BuildingElectricity = z.infer<typeof BuildingElectricitySchema>;

const BuildingHeritageSchema = z.object({
  monumentStatus: z.enum(['monument', 'surroundings']).nullable(),
  monument: z
    .object({
      name: z.string().min(1),
      distance: z.number().int().nonnegative().nullable(),
    })
    .nullable(),
  planHeritage: z.boolean(),
});

export type BuildingHeritage = z.infer<typeof BuildingHeritageSchema>;

const BuildingSocialHousingSchema = z.object({
  dwellingCount: z.number().int().min(2),
  hasAccessibleDwelling: z.boolean().nullable(),
});

export type BuildingSocialHousing = z.infer<typeof BuildingSocialHousingSchema>;

const HEAT_NETWORK_DISTANCES = [
  'connected',
  'under100m',
  'from100To200m',
  'from200To400m',
  'over400m',
] as const;

const BuildingHeatNetworkSchema = z.object({
  distance: z.enum(HEAT_NETWORK_DISTANCES).nullable(),
  planned: z.boolean().nullable(),
  priorityArea: z.boolean(),
});

export type BuildingHeatNetwork = z.infer<typeof BuildingHeatNetworkSchema>;

const DwellingBuildingDetailsSchema = z.object({
  groupBuildingCount: z.number().int().positive(),
  usage: z.enum(BUILDING_USAGES).nullable(),
  constructionYear: z.number().int().nullable(),
  wallMaterials: z.array(z.enum(WALL_MATERIALS)),
  roofMaterials: z.array(z.enum(ROOF_MATERIALS)),
  levelCount: z.number().int().positive().nullable(),
  height: z.number().positive().nullable(),
  dwellingCount: z.number().int().nonnegative().nullable(),
  renewablePotential: RenewablePotentialSchema.nullable(),
  electricity: BuildingElectricitySchema.nullable(),
  heritage: BuildingHeritageSchema.nullable(),
  socialHousing: BuildingSocialHousingSchema.nullable(),
  heatNetwork: BuildingHeatNetworkSchema.nullable(),
});

export type DwellingBuildingDetails = z.infer<
  typeof DwellingBuildingDetailsSchema
>;

const CONDOMINIUM_PERIODS = [
  'before1949',
  'from1949To1960',
  'from1961To1974',
  'from1975To1993',
  'from1994To2000',
  'from2001To2010',
  'since2011',
] as const;

const CONDOMINIUM_MANDATES = [
  'current',
  'none',
  'expiredWithoutSuccessor',
  'expiredWithSuccessor',
] as const;

const DwellingCondominiumSchema = z.object({
  id: z.string(),
  name: z.string().nullable(),
  lotCount: z.number().int().nonnegative().nullable(),
  dwellingLotCount: z.number().int().nonnegative().nullable(),
  parkingLotCount: z.number().int().nonnegative().nullable(),
  constructionPeriod: z.enum(CONDOMINIUM_PERIODS).nullable(),
  managerType: z.enum(['professional', 'volunteer']).nullable(),
  mandate: z.enum(CONDOMINIUM_MANDATES).nullable(),
});

export type DwellingCondominium = z.infer<typeof DwellingCondominiumSchema>;

/**
 * Response of GET /dwellings/:addressId: what the open data says about an
 * address and its building. Never any individual sale.
 */
export const DwellingSchema = z.object({
  address: AddressSuggestionSchema,
  diagnosis: DwellingDiagnosisSchema.nullable(),
  /** The most recent construction year the retained diagnoses give. */
  constructionYear: z.number().int().nullable(),
  buildingDetails: DwellingBuildingDetailsSchema.nullable(),
  condominium: DwellingCondominiumSchema.nullable(),
  collective: DwellingCollectiveSchema.nullable(),
  parcels: z.array(DwellingParcelSchema),
  iris: DwellingIrisSchema.nullable(),
  /** When the loaded extract was retrieved from its sources. */
  retrievedOn: z.record(z.string(), z.iso.date()),
  permits: z.array(DwellingPermitSchema),
  internet: DwellingInternetSchema.nullable(),
});

export type Dwelling = z.infer<typeof DwellingSchema>;
