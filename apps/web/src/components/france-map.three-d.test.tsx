import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { emit, fake, resetFake } from '../../test/maplibre-fake';
import { NO_FILTER, layerFilter, readFilters } from '@/lib/map-filters';
import { FranceMap } from './france-map';

vi.mock('maplibre-gl', () => import('../../test/maplibre-fake'));

const RENDER_HEIGHT = ['coalesce', ['to-number', ['get', 'render_height']], 0];

const threeDButton = (): HTMLElement =>
  within(screen.getByRole('region', { name: 'Carte de France' })).getByRole(
    'button',
    { name: 'Vue 3D' },
  );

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

describe('FranceMap 3D view', () => {
  afterEach(() => {
    cleanup();
    resetFake();
    window.history.replaceState(null, '', '/');
  });

  it.each(['', '#18/43.6/1.49/0/75'])(
    'opens on France at 50° for %s',
    (hash) => {
      window.history.replaceState(null, '', '/carte' + hash);
      render(<FranceMap />);
      expect(fake.options.at(-1)).toMatchObject({
        bounds: [
          [-5.15, 41.33],
          [9.57, 51.09],
        ],
        pitch: 50,
        hash: true,
      });
      expect(threeDButton().getAttribute('aria-pressed')).toBe('true');
    },
  );

  it('returns tilted after leaving a flat map for another page', () => {
    window.history.replaceState(null, '', '/carte#17/43.6/1.49');
    const view = render(<FranceMap />);
    expect(threeDButton().getAttribute('aria-pressed')).toBe('false');
    view.unmount();
    window.history.replaceState(null, '', '/carte');
    render(<FranceMap />);
    expect(fake.hashes.at(-1)).toBe('');
    expect(threeDButton().getAttribute('aria-pressed')).toBe('true');
  });

  it('opens flat for a position without pitch', () => {
    window.history.replaceState(null, '', '/carte#17/43.6/1.49');
    render(<FranceMap />);
    emit('load');
    expect(threeDButton().getAttribute('aria-pressed')).toBe('false');
    expect(threeDButton().getAttribute('type')).toBe('button');
    expect(fake.layerLayouts.get('buildings-volumes')).toEqual({
      visibility: 'none',
    });
    expect(fake.layerFilters.get('buildings-fill')).toEqual(
      layerFilter(NO_FILTER),
    );
  });

  it('tilts the map to 50° and lays it flat again, north up', () => {
    window.history.replaceState(null, '', '/carte#17/43.6/1.49');
    render(<FranceMap />);
    emit('load');
    fireEvent.click(threeDButton());
    expect(fake.eases).toEqual([{ pitch: 50 }]);
    expect(threeDButton().getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(threeDButton());
    expect(fake.eases).toEqual([{ pitch: 50 }, { pitch: 0, bearing: 0 }]);
    expect(threeDButton().getAttribute('aria-pressed')).toBe('false');
  });

  it.each([
    [0.4, 'false'],
    [0.5, 'true'],
    [1, 'true'],
    [35, 'true'],
  ])('follows the tilt of the map, pressed at %s°: %s', (pitch, pressed) => {
    render(<FranceMap />);
    emit('load');
    tilt(pitch);
    expect(threeDButton().getAttribute('aria-pressed')).toBe(pressed);
  });

  it('opens in 3D when the map opens tilted', () => {
    window.history.replaceState(null, '', '/carte#17/43.6/1.49/0/60');
    render(<FranceMap />);
    emit('load');
    expect(threeDButton().getAttribute('aria-pressed')).toBe('true');
    expect(fake.layerLayouts.get('buildings-volumes')).toEqual({
      visibility: 'visible',
    });
  });

  it('draws the buildings with a height as volumes in 3D, filtered like the flat ones', () => {
    window.history.replaceState(null, '', '/?dpe=A,B#17/43.6/1.49');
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
    const kept = layerFilter(readFilters('?dpe=A,B,C,E,F,G,aucun'));
    expect(lastOf(fake.filters, 'buildings-volumes')).toEqual({
      id: 'buildings-volumes',
      filter: ['all', kept, ['>', RENDER_HEIGHT, 0]],
    });
    expect(lastOf(fake.filters, 'buildings-fill')).toEqual({
      id: 'buildings-fill',
      filter: ['all', kept, ['<=', RENDER_HEIGHT, 0]],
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
      value: [
        'case',
        ['==', ['get', 'rnb_id'], ''],
        '#1c2b30',
        expect.arrayContaining(['match']),
      ],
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
        expect.arrayContaining(['match']),
      ],
    });
    vi.unstubAllGlobals();
  });
});
