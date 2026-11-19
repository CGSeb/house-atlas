import { z } from 'zod';
import { AddressSuggestionSchema } from './address-search.js';

/** Params of GET /dwellings/:addressId: a national address identifier (BAN). */
export const DwellingParamsSchema = z.object({
  addressId: z.string().regex(/^[0-9A-Za-z_]{1,64}$/),
});

export type DwellingParams = z.infer<typeof DwellingParamsSchema>;

/** The latest energy diagnosis (DPE) published for an address. Any field may be missing from the source. */
const DwellingDiagnosisSchema = z.object({
  issuedOn: z.iso.date().nullable(),
  energyLabel: z.string().nullable(),
  climateLabel: z.string().nullable(),
  buildingType: z.string().nullable(),
  constructionYear: z.number().int().nullable(),
  livingArea: z.number().nonnegative().nullable(),
});

export type DwellingDiagnosis = z.infer<typeof DwellingDiagnosisSchema>;

/** A cadastral parcel of an address; its area is null when the cadastre extract does not hold it. */
const DwellingParcelSchema = z.object({
  id: z.string(),
  area: z.number().int().nullable(),
});

export type DwellingParcel = z.infer<typeof DwellingParcelSchema>;

/** The IRIS zone, the Insee neighbourhood, an address lies in. */
const DwellingIrisSchema = z.object({
  code: z.string(),
  name: z.string(),
});

/**
 * Response of GET /dwellings/:addressId: what the open data says about an
 * address and its building. Never any individual sale.
 */
export const DwellingSchema = z.object({
  address: AddressSuggestionSchema,
  diagnosis: DwellingDiagnosisSchema.nullable(),
  parcels: z.array(DwellingParcelSchema),
  iris: DwellingIrisSchema.nullable(),
});

export type Dwelling = z.infer<typeof DwellingSchema>;
