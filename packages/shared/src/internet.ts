import { z } from 'zod';

export const INTERNET_TECHNOLOGIES = [
  'fibre',
  'cable',
  'copper',
  'fastRadio',
  'radio',
  'fixed4g',
  'satellite',
] as const;

const buildingCount = z.number().int().positive();

const InternetAccessSchema = z.object({
  technology: z.enum(INTERNET_TECHNOLOGIES),
  buildingCount,
  download: z.object({
    min: z.number().positive(),
    max: z.number().positive().nullable(),
  }),
  operators: z.array(z.string()),
});

export type InternetAccess = z.infer<typeof InternetAccessSchema>;

export const DwellingInternetSchema = z.object({
  buildingCount,
  accesses: z.array(InternetAccessSchema),
});

export type DwellingInternet = z.infer<typeof DwellingInternetSchema>;
