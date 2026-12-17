import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  emit,
  fake,
  resetFake,
  WHITE_UNDER_IGN_PLAN,
} from '../../../../test/maplibre-fake';
import { SituationMap } from './situation-map';

vi.mock('maplibre-gl', () => import('../../../../test/maplibre-fake'));

const FLOREAL = { longitude: 1.49562, latitude: 43.61436 };

describe('SituationMap', () => {
  afterEach(() => {
    cleanup();
    resetFake();
    document.documentElement.style.removeProperty('--accent');
  });

  it('centers a still map on the address and marks it', () => {
    document.documentElement.style.setProperty('--accent', '#1f4fd1');
    render(<SituationMap {...FLOREAL} rnbId="1K3ZEF251TEQ" />);

    expect(fake.options).toEqual([
      expect.objectContaining({
        center: [1.49562, 43.61436],
        zoom: 17,
        interactive: false,
      }),
    ]);
    expect(fake.markers).toEqual([
      { options: { color: '#1f4fd1' }, position: [1.49562, 43.61436] },
    ]);
  });

  it('colors the buildings by their label and outlines the one of the address', () => {
    render(<SituationMap {...FLOREAL} rnbId="1K3ZEF251TEQ" />);

    emit('load');

    expect(fake.sources).toMatchObject([
      {
        id: 'buildings',
        source: {
          tiles: ['http://localhost:3000/tiles/building_map/{z}/{x}/{y}'],
        },
      },
    ]);
    expect(fake.layers).toEqual([
      'buildings-fill',
      'buildings-selected-casing',
      'buildings-selected',
    ]);
    expect(fake.layerFilters.get('buildings-selected')).toEqual([
      '==',
      ['get', 'rnb_id'],
      '1K3ZEF251TEQ',
    ]);
  });

  it('only marks the address when no building is attached to it', () => {
    render(<SituationMap {...FLOREAL} rnbId={null} />);

    emit('load');

    expect(fake.layers).toEqual(['buildings-fill']);
    expect(fake.markers).toHaveLength(1);
    expect(
      screen.getByRole('figure', { name: /l’adresse, marquée/ }),
    ).toBeDefined();
  });

  it('lays the IGN plan on a white background, so a missing tile stays white', () => {
    render(<SituationMap {...FLOREAL} rnbId="1K3ZEF251TEQ" />);

    expect(fake.drawnStyles).toEqual(WHITE_UNDER_IGN_PLAN);
  });

  it('says when it is drawn', () => {
    render(<SituationMap {...FLOREAL} rnbId="1K3ZEF251TEQ" />);
    const map = screen.getByRole('figure', {
      name: /le bâtiment de l’adresse/,
    });
    expect(map.getAttribute('aria-busy')).toBe('true');

    emit('idle');

    expect(map.getAttribute('aria-busy')).toBe('false');
  });
});
