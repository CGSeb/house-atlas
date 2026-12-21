import { z } from 'zod';
import { HousingSchema } from './housing.js';
import { LivingStandardSchema } from './living-standard.js';

/** Params of GET /neighbourhoods/:code: an IRIS code, the commune's INSEE code followed by 4 digits. */
export const NeighbourhoodParamsSchema = z.object({
  code: z.string().regex(/^(\d{2}|2A|2B)\d{7}$/),
});

export type NeighbourhoodParams = z.infer<typeof NeighbourhoodParamsSchema>;

export const IrisKindSchema = z
  .enum(['housing', 'activity', 'various', 'wholeCommune'])
  .nullable();

export type IrisKind = z.infer<typeof IrisKindSchema>;

export const ENERGY_LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G'] as const;

const countSchema = z.number().int().nonnegative();

/** Construction periods, cut at the first thermal regulations (1974, 2000) and at RT 2012. */
export const CONSTRUCTION_PERIODS = [
  { from: null, to: 1948 },
  { from: 1949, to: 1974 },
  { from: 1975, to: 2000 },
  { from: 2001, to: 2012 },
  { from: 2013, to: null },
] as const;

const ConstructionPeriodSchema = z.object({
  from: z.number().int().nullable(),
  to: z.number().int().nullable(),
  count: countSchema,
});

const HeatIslandSchema = z
  .object({
    intensity: z.number().nonnegative(),
    level: z.enum(['low', 'medium', 'high']),
  })
  .nullable();

/**
 * Response of GET /neighbourhoods/:code. Each distribution gives the number of
 * energy diagnoses (DPE) it rests on: one per diagnosed dwelling or building.
 */
export const NeighbourhoodSchema = z.object({
  code: z.string(),
  name: z.string(),
  kind: IrisKindSchema,
  communeCode: z.string(),
  communeName: z.string().nullable(),
  buildings: countSchema,
  energyLabels: z.object({
    diagnoses: countSchema,
    counts: z.array(
      z.object({ label: z.enum(ENERGY_LABELS), count: countSchema }),
    ),
  }),
  constructionPeriods: z.object({
    diagnoses: countSchema,
    counts: z.array(ConstructionPeriodSchema),
  }),
  heatIsland: HeatIslandSchema,
  housing: HousingSchema,
  livingStandard: LivingStandardSchema.extend({
    communeMedian: z.number().int().nullable(),
  }),
});

export type Neighbourhood = z.infer<typeof NeighbourhoodSchema>;
