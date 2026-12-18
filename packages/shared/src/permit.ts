import { z } from 'zod';

const PERMIT_KINDS = [
  'building',
  'priorDeclaration',
  'demolition',
  'development',
] as const;

const PERMIT_NATURES = [
  'newConstruction',
  'extension',
  'transformation',
  'transformationWithExtension',
  'transformationWithReduction',
  'reduction',
  'worksOnExisting',
] as const;

const PERMIT_PROGRESSES = ['authorized', 'started', 'completed'] as const;

const PERMIT_LINKS = ['parcel', 'address'] as const;

const createdAmount = z.number().int().positive().nullable();

export const DwellingPermitSchema = z.object({
  number: z.string(),
  kind: z.enum(PERMIT_KINDS),
  authorizedOn: z.iso.date().nullable(),
  nature: z.enum(PERMIT_NATURES).nullable(),
  createdDwellings: createdAmount,
  createdHousingArea: createdAmount,
  createdPremisesArea: createdAmount,
  progress: z.enum(PERMIT_PROGRESSES).nullable(),
  link: z.enum(PERMIT_LINKS),
});

export type DwellingPermit = z.infer<typeof DwellingPermitSchema>;
