import { z } from 'zod';

const count = z.number().int().nonnegative();

const period = <F extends number | null, T extends number>(from: F, to: T) =>
  z.object({ from: z.literal(from), to: z.literal(to), count });

export const HousingSchema = z.discriminatedUnion('status', [
  z.object({ status: z.literal('missing') }),
  z.object({ status: z.literal('insufficient') }),
  z.object({
    status: z.literal('available'),
    reliable: z.boolean(),
    dwellings: count,
    mainResidences: count,
    uses: z.object({ main: count, secondary: count, vacant: count }),
    types: z.object({ houses: count, apartments: count, others: count }),
    occupancies: z.object({
      owners: count,
      unfurnishedPrivateTenants: count,
      socialTenants: count,
      furnishedTenants: count,
      freeOccupants: count,
    }),
    rooms: z.object({
      one: count,
      two: count,
      three: count,
      four: count,
      fiveOrMore: count,
    }),
    constructionPeriods: z.tuple([
      period(null, 1918),
      period(1919, 1945),
      period(1946, 1970),
      period(1971, 1990),
      period(1991, 2005),
      period(2006, 2020),
    ]),
  }),
]);
