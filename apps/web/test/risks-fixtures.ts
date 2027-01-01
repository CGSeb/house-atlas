import type {
  AddressRisks,
  AddressSuggestion,
  NoiseExposure,
} from '@house-atlas/shared';
import { vi } from 'vitest';

export const ADDRESS: AddressSuggestion = {
  id: '31044_0329_00018',
  label: '18 Rue Floréal, 31130 Balma',
  rnbId: '1K3ZEF251TEQ',
  longitude: 1.49534,
  latitude: 43.61425,
};

export const SOURCE = {
  title: 'Source' as const,
  name: 'Géorisques',
  date: '20/11/2026',
  details: [
    'Géorisques (BRGM, ministère de la Transition écologique), données récupérées le 20/11/2026',
  ],
};

const NOISE: NoiseExposure = {
  road: { low: 65, high: 70 },
  rail: { low: 75, high: null },
};

export const BALMA: AddressRisks = {
  communeCode: '31044',
  clayExposure: 'high',
  seismicZone: 1,
  radonClass: 2,
  noiseExposure: NOISE,
  naturalRisks: [
    {
      code: '11',
      label: 'Inondation',
      subtypes: [
        "Par une crue à débordement lent de cours d'eau",
        'Par remontées de nappes naturelles',
      ],
    },
    { code: '12', label: 'Mouvement de terrain', subtypes: [] },
  ],
  technologicalRisks: [
    { code: '23', label: 'Rupture de barrage', subtypes: [] },
  ],
  preventionPlans: [
    {
      name: 'PPR Hers-Mort aval',
      risks: ['Inondation'],
      state: 'inForce',
      approvedOn: '2007-11-09',
    },
    {
      name: 'PPR Sécheresse',
      risks: ['Mouvement de terrain', 'Inondation'],
      state: 'inForce',
      approvedOn: null,
    },
    {
      name: 'PPRT Dépôt',
      risks: [],
      state: 'inPreparation',
      approvedOn: null,
    },
  ],
  disasters: [
    { label: 'Sécheresse', orders: 13, latestPublishedOn: '2023-06-10' },
    { label: 'Tempête', orders: 1, latestPublishedOn: '1982-12-02' },
  ],
};

export const NOTHING: AddressRisks = {
  communeCode: '31411',
  clayExposure: null,
  seismicZone: null,
  radonClass: null,
  noiseExposure: { road: null, rail: null },
  naturalRisks: [],
  technologicalRisks: [],
  preventionPlans: [],
  disasters: [],
};

export function stubWidth(width: number): (next: number) => void {
  let current = width;
  const listeners = new Set<() => void>();
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: current >= 960,
    media: query,
    addEventListener: (_: string, listener: () => void) =>
      listeners.add(listener),
    removeEventListener: (_: string, listener: () => void) =>
      listeners.delete(listener),
  }));
  return (next: number) => {
    current = next;
    listeners.forEach((listener) => listener());
  };
}
