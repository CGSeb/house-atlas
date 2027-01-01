import { describe, expect, it } from 'vitest';
import type { AddressRisks } from '@house-atlas/shared';
import {
  type DrawingLegend,
  isLegendGroup,
  legendsFit,
} from '@/lib/drawing-legends';
import { risksScene } from './risks-scene';

const LONGEST: AddressRisks = {
  communeCode: '31411',
  clayExposure: 'high',
  seismicZone: 5,
  radonClass: 3,
  noiseExposure: { road: { low: 65, high: 70 }, rail: { low: 75, high: null } },
  naturalRisks: [
    {
      code: '11',
      label: 'Transport de marchandises dangereuses',
      subtypes: [
        'Par accident de la route',
        'Par déversement de produits chimiques',
      ],
    },
    { code: '12', label: 'Mouvement de terrain', subtypes: [] },
    { code: '32', label: 'Inondations de terrains miniers', subtypes: [] },
    { code: '13', label: 'Rupture de barrage', subtypes: [] },
  ],
  technologicalRisks: [],
  preventionPlans: [],
  disasters: [],
};

describe('risksScene legends', () => {
  it.each([960, 1280, 1600])(
    'never covers two legends at %i px, with the longest texts',
    (width) => {
      const { items } = risksScene({ risks: LONGEST, home: 'house' });

      expect(legendsFit(items, width)).toBe(true);
    },
  );

  it('keeps four listed risks at most, in the order of the source', () => {
    const { items } = risksScene({ risks: LONGEST, home: 'house' });
    const names = items
      .filter((item): item is DrawingLegend => !isLegendGroup(item))
      .map((item) => item.name);

    expect(names).toEqual([
      'Argiles',
      'Bruit routier',
      'Bruit ferroviaire',
      'Transport de marchandises dangereuses',
      'Mouvement de terrain',
      'Inondations de terrains miniers',
      'Rupture de barrage',
      'Radon',
      'Sismicité',
    ]);
  });
});
