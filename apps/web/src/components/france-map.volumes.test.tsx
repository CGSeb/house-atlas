import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { emit, fake, resetFake } from '../../test/maplibre-fake';
import { ENERGY_COLORS } from '@/lib/energy-labels';
import { layerFilter, readFilters } from '@/lib/map-filters';
import { NO_DPE_BUILDING_COLOR } from '@/lib/map-colors';
import { writeFlatPreference } from '@/lib/flat-preference';
import { FranceMap } from './france-map';
vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: vi.fn<(href: string) => void>() }),
}));

vi.mock('maplibre-gl', () => import('../../test/maplibre-fake'));

const RENDER_HEIGHT = ['coalesce', ['to-number', ['get', 'render_height']], 0];

const lastOf = (list: unknown[], id: string): unknown =>
  list.findLast(
    (entry) =>
      typeof entry === 'object' &&
      entry !== null &&
      'id' in entry &&
      entry.id === id,
  );

function tilt(pitch: number): void {
  fake.pitch = pitch;
  emit('pitch');
}

describe('FranceMap building volumes', () => {
  afterEach(() => {
    cleanup();
    resetFake();
    writeFlatPreference(false);
    window.history.replaceState(null, '', '/');
    vi.unstubAllGlobals();
  });

  it('draws the buildings with a height as volumes in 3D, filtered like the flat ones', () => {
    window.history.replaceState(null, '', '/?dpe=A,B#17/43.6/1.49/0/0');
    render(<FranceMap />);
    emit('load');
    const kept = layerFilter(readFilters('?dpe=A,B'));
    expect(fake.layerFilters.get('buildings-volumes')).toEqual([
      'all',
      kept,
      ['>', RENDER_HEIGHT, 0],
    ]);
    tilt(60);
    expect(lastOf(fake.layouts, 'buildings-volumes')).toEqual({
      id: 'buildings-volumes',
      name: 'visibility',
      value: 'visible',
    });
    expect(lastOf(fake.filters, 'buildings-fill')).toEqual({
      id: 'buildings-fill',
      filter: ['all', kept, ['<=', RENDER_HEIGHT, 0]],
    });
    tilt(0);
    expect(lastOf(fake.layouts, 'buildings-volumes')).toEqual({
      id: 'buildings-volumes',
      name: 'visibility',
      value: 'none',
    });
    expect(lastOf(fake.filters, 'buildings-fill')).toEqual({
      id: 'buildings-fill',
      filter: kept,
    });
  });

  it('applies a filter changed in 3D to the volumes', () => {
    render(<FranceMap />);
    emit('load');
    fireEvent.click(
      within(
        screen.getByRole('group', { name: 'Étiquette énergie' }),
      ).getByRole('button', { name: 'D' }),
    );
    const kept = layerFilter(readFilters('?dpe=D'));
    tilt(60);
    expect(lastOf(fake.filters, 'buildings-volumes')).toEqual({
      id: 'buildings-volumes',
      filter: ['all', kept, ['>', RENDER_HEIGHT, 0]],
    });
    expect(lastOf(fake.filters, 'buildings-fill')).toEqual({
      id: 'buildings-fill',
      filter: ['all', kept, ['<=', RENDER_HEIGHT, 0]],
    });
    expect(lastOf(fake.filters, 'buildings-roofs')).toEqual({
      id: 'buildings-roofs',
      filter: ['all', kept, ['>', RENDER_HEIGHT, 0]],
    });
  });

  it('raises the volumes to their height at 0.9 opacity', () => {
    render(<FranceMap />);
    emit('load');
    const paint = fake.layerPaints.get('buildings-volumes');
    expect(paint).toHaveProperty('fill-extrusion-height', RENDER_HEIGHT);
    expect(paint).toHaveProperty('fill-extrusion-opacity', 0.9);
  });

  it('keeps the thick white ground outline of the selected building in 3D, and clears it on a click outside any building', () => {
    vi.stubGlobal('fetch', () => new Promise(() => undefined));
    fake.features.push({ properties: { rnb_id: '1K3ZEF251TEQ' } });
    render(<FranceMap />);
    emit('load');
    expect(fake.layerPaints.get('buildings-selected-casing')).toEqual({
      'line-color': '#ffffff',
      'line-width': 7,
    });
    emit('click');
    const panel = (): HTMLElement | null =>
      screen.queryByRole('region', { name: 'Bâtiment sélectionné' });
    expect(panel()).not.toBeNull();
    expect(lastOf(fake.filters, 'buildings-selected-casing')).toEqual({
      id: 'buildings-selected-casing',
      filter: ['==', ['get', 'rnb_id'], '1K3ZEF251TEQ'],
    });
    fake.features.length = 0;
    emit('click');
    expect(panel()).toBeNull();
    expect(lastOf(fake.filters, 'buildings-selected-casing')).toEqual({
      id: 'buildings-selected-casing',
      filter: ['==', ['get', 'rnb_id'], ''],
    });
    expect(lastOf(fake.paints, 'buildings-volumes')).toEqual({
      id: 'buildings-volumes',
      name: 'fill-extrusion-color',
      value: ['case', ['==', ['get', 'rnb_id'], ''], '#1c2b30', '#f4e7cf'],
    });
    vi.unstubAllGlobals();
  });

  it('colors the selected volume dark', () => {
    vi.stubGlobal('fetch', () => new Promise(() => undefined));
    fake.features.push({ properties: { rnb_id: '1K3ZEF251TEQ' } });
    render(<FranceMap />);
    emit('load');
    emit('click');
    expect(lastOf(fake.paints, 'buildings-volumes')).toEqual({
      id: 'buildings-volumes',
      name: 'fill-extrusion-color',
      value: [
        'case',
        ['==', ['get', 'rnb_id'], '1K3ZEF251TEQ'],
        '#1c2b30',
        '#f4e7cf',
      ],
    });
    vi.unstubAllGlobals();
  });

  it('colors the roofs with the seven energy labels and the off-white of the buildings without DPE', () => {
    render(<FranceMap />);
    emit('load');
    expect(fake.layerPaints.get('buildings-roofs')).toEqual({
      'fill-extrusion-color': [
        'match',
        ['get', 'energy_label'],
        'A',
        ENERGY_COLORS.A,
        'B',
        ENERGY_COLORS.B,
        'C',
        ENERGY_COLORS.C,
        'D',
        ENERGY_COLORS.D,
        'E',
        ENERGY_COLORS.E,
        'F',
        ENERGY_COLORS.F,
        'G',
        ENERGY_COLORS.G,
        NO_DPE_BUILDING_COLOR,
      ],
      'fill-extrusion-base': RENDER_HEIGHT,
      'fill-extrusion-height': ['+', RENDER_HEIGHT, 0.5],
      'fill-extrusion-opacity': 0.9,
    });
  });

  it('shows the roofs only in the tilted view and colors the facades neutral there', () => {
    render(<FranceMap />);
    emit('load');
    expect(fake.layerLayouts.get('buildings-roofs')).toEqual({
      visibility: 'none',
    });
    expect(fake.layerPaints.get('buildings-volumes')).toHaveProperty(
      'fill-extrusion-color',
      ['case', ['==', ['get', 'rnb_id'], ''], '#1c2b30', '#f4e7cf'],
    );
    tilt(60);
    expect(lastOf(fake.layouts, 'buildings-roofs')).toEqual({
      id: 'buildings-roofs',
      name: 'visibility',
      value: 'visible',
    });
    tilt(0);
    expect(lastOf(fake.layouts, 'buildings-roofs')).toEqual({
      id: 'buildings-roofs',
      name: 'visibility',
      value: 'none',
    });
  });

  it('selects the building of a click on a rendered roof', () => {
    vi.stubGlobal('fetch', () => new Promise(() => undefined));
    fake.features.push({ properties: { rnb_id: '1K3ZEF251TEQ' } });
    render(<FranceMap />);
    emit('load');
    emit('click');
    expect(
      fake.queryLayers.some((layers) => layers.includes('buildings-roofs')),
    ).toBe(true);
    expect(
      screen.getByRole('region', { name: 'Bâtiment sélectionné' }),
    ).toBeDefined();
    vi.unstubAllGlobals();
  });
});
