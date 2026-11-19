import { z } from 'zod';

export const ADDRESS_QUERY_MIN_LENGTH = 3;
export const ADDRESS_QUERY_MAX_LENGTH = 120;

/** Query of GET /addresses/search. */
export const AddressSearchQuerySchema = z.object({
  q: z
    .string()
    .trim()
    .min(ADDRESS_QUERY_MIN_LENGTH)
    .max(ADDRESS_QUERY_MAX_LENGTH),
});

export type AddressSearchQuery = z.infer<typeof AddressSearchQuerySchema>;

/** An address of the loaded territory, with the building it belongs to, the nearest one when several do. */
export const AddressSuggestionSchema = z.object({
  id: z.string(),
  label: z.string(),
  rnbId: z.string().nullable(),
  longitude: z.number().min(-180).max(180),
  latitude: z.number().min(-90).max(90),
});

export type AddressSuggestion = z.infer<typeof AddressSuggestionSchema>;

/** Response of GET /addresses/search: the best matches of the loaded territory. */
export const AddressSearchResponseSchema = z.object({
  suggestions: z.array(AddressSuggestionSchema),
});

export type AddressSearchResponse = z.infer<typeof AddressSearchResponseSchema>;
