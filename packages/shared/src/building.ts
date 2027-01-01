import { z } from 'zod';
import { AddressSuggestionSchema } from './address-search.js';
import { BuildingUsageSchema } from './building-usage.js';

/** Params of GET /buildings/:rnbId: a national building identifier (RNB). */
export const BuildingParamsSchema = z.object({
  rnbId: z.string().regex(/^[0-9A-Z]{12}$/),
});

export type BuildingParams = z.infer<typeof BuildingParamsSchema>;

/** Response of GET /buildings/:rnbId: its latest energy label and its addresses, in reading order. */
export const BuildingSchema = z.object({
  rnbId: z.string(),
  energyLabel: z.string().nullable(),
  constructionYear: z.number().int().nullable(),
  height: z.number().positive().nullable(),
  levelCount: z.number().int().positive().nullable(),
  diagnosisDate: z.iso.date().nullable(),
  usage: BuildingUsageSchema.nullable(),
  addresses: z.array(AddressSuggestionSchema),
});

export type Building = z.infer<typeof BuildingSchema>;
