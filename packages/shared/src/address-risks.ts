import { z } from 'zod';

const ListedRiskSchema = z.object({
  code: z.string(),
  label: z.string(),
  subtypes: z.array(z.string()),
});

export type ListedRisk = z.infer<typeof ListedRiskSchema>;

const PreventionPlanSchema = z.object({
  name: z.string(),
  risks: z.array(z.string()),
  state: z.enum(['inForce', 'inPreparation']),
  approvedOn: z.iso.date().nullable(),
});

export type PreventionPlan = z.infer<typeof PreventionPlanSchema>;

const DisasterTypeSchema = z.object({
  label: z.string(),
  orders: z.number().int().positive(),
  latestPublishedOn: z.iso.date(),
});

export type DisasterType = z.infer<typeof DisasterTypeSchema>;

const NoiseBandSchema = z.object({
  low: z.number().int().min(0),
  high: z.number().int().min(0).nullable(),
});

export type NoiseBand = z.infer<typeof NoiseBandSchema>;

const NoiseExposureSchema = z.object({
  road: NoiseBandSchema.nullable(),
  rail: NoiseBandSchema.nullable(),
});

export type NoiseExposure = z.infer<typeof NoiseExposureSchema>;

export const AddressRisksSchema = z.object({
  communeCode: z.string(),
  clayExposure: z.enum(['low', 'medium', 'high']).nullable(),
  seismicZone: z.number().int().min(1).max(5).nullable(),
  radonClass: z.number().int().min(1).max(3).nullable(),
  noiseExposure: NoiseExposureSchema,
  naturalRisks: z.array(ListedRiskSchema),
  technologicalRisks: z.array(ListedRiskSchema),
  preventionPlans: z.array(PreventionPlanSchema),
  disasters: z.array(DisasterTypeSchema),
});

export type AddressRisks = z.infer<typeof AddressRisksSchema>;
