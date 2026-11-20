import { z } from 'zod';
import { AddressSuggestionSchema } from './address-search.js';

/** Params of GET /dwellings/:addressId: a national address identifier (BAN). */
export const DwellingParamsSchema = z.object({
  addressId: z.string().regex(/^[0-9A-Za-z_]{1,64}$/),
});

export type DwellingParams = z.infer<typeof DwellingParamsSchema>;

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
  /** How many other diagnoses are published for the address itself. */
  othersAtAddress: z.number().int().nonnegative(),
});

export type DwellingDiagnosis = z.infer<typeof DwellingDiagnosisSchema>;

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
  kind: z.enum(['housing', 'activity', 'various', 'wholeCommune']).nullable(),
  commune: z.string(),
});

export type DwellingIris = z.infer<typeof DwellingIrisSchema>;

/**
 * Response of GET /dwellings/:addressId: what the open data says about an
 * address and its building. Never any individual sale.
 */
export const DwellingSchema = z.object({
  address: AddressSuggestionSchema,
  diagnosis: DwellingDiagnosisSchema.nullable(),
  /** The most recent construction year the retained diagnoses give. */
  constructionYear: z.number().int().nullable(),
  parcels: z.array(DwellingParcelSchema),
  iris: DwellingIrisSchema.nullable(),
  /** When the loaded extract was retrieved from its sources. */
  retrievedOn: z.record(z.string(), z.iso.date()),
});

export type Dwelling = z.infer<typeof DwellingSchema>;
