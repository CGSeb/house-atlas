import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  emit,
  fake,
  Map as FakeMap,
  resetFake,
} from '../../test/maplibre-fake';
import { readFlatPreference, writeFlatPreference } from '@/lib/flat-preference';
import { FranceMap } from './france-map';
vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: vi.fn<(href: string) => void>() }),
}));

vi.mock('maplibre-gl', () => import('../../test/maplibre-fake'));

const flatButton = (): HTMLElement =>
  within(screen.getByRole('region', { name: 'Carte de France' })).getByRole(
    'button',
    { name: 'Forcer la vue 2D' },
  );

describe('FranceMap view from flat to 3D on zoom', () => {
  afterEach(() => {
    cleanup();
    resetFake();
    writeFlatPreference(false);
    window.history.replaceState(null, '', '/');
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it.each(['', '#18/43.6/1.49/0/75'])(
    'opens on France flat, north up, for %s',
    (hash) => {
      window.history.replaceState(null, '', '/carte' + hash);
      render(<FranceMap />);
      expect(fake.options.at(-1)).toMatchObject({
        bounds: [
          [-5.15, 41.33],
          [9.57, 51.09],
        ],
        hash: true,
      });
      expect(fake.pitch).toBe(0);
      expect(flatButton().getAttribute('aria-pressed')).toBe('false');
    },
  );

  it('opens tilted at 45° for a position at zoom 16 without pitch', () => {
    window.history.replaceState(null, '', '/carte#17/43.6/1.49');
    render(<FranceMap />);
    emit('load');
    expect(fake.eases).toEqual([{ pitch: 45 }]);
    expect(fake.pitch).toBe(45);
    expect(flatButton().getAttribute('aria-pressed')).toBe('false');
    expect(fake.layerLayouts.get('buildings-volumes')).toEqual({
      visibility: 'visible',
    });
  });

  it('keeps the pitch a shared link carries at zoom 16 or more', () => {
    window.history.replaceState(null, '', '/carte#17/43.6/1.49/0/60');
    render(<FranceMap />);
    emit('load');
    expect(fake.eases).toEqual([]);
    expect(fake.pitch).toBe(60);
    expect(fake.layerLayouts.get('buildings-volumes')).toEqual({
      visibility: 'visible',
    });
  });

  it('keeps the flat view a shared link carries at zoom 16 or more', () => {
    window.history.replaceState(null, '', '/carte#17/43.6/1.49/0/0');
    render(<FranceMap />);
    emit('load');
    expect(fake.eases).toEqual([]);
    expect(fake.pitch).toBe(0);
    expect(fake.layerLayouts.get('buildings-volumes')).toEqual({
      visibility: 'none',
    });
  });

  it('opens flat below zoom 16 even when the link carries a pitch', () => {
    fake.zoom = 13;
    window.history.replaceState(null, '', '/carte#13/43.6/1.49/0/50');
    render(<FranceMap />);
    emit('load');
    expect(fake.pitch).toBe(0);
    expect(fake.layerLayouts.get('buildings-volumes')).toEqual({
      visibility: 'none',
    });
  });

  it('opens flat when the preference forces the 2D view, and keeps it', () => {
    writeFlatPreference(true);
    window.history.replaceState(null, '', '/carte#17/43.6/1.49/0/50');
    render(<FranceMap />);
    emit('load');
    expect(fake.pitch).toBe(0);
    expect(flatButton().getAttribute('aria-pressed')).toBe('true');
    cleanup();
    render(<FranceMap />);
    emit('load');
    expect(fake.pitch).toBe(0);
    expect(flatButton().getAttribute('aria-pressed')).toBe('true');
    expect(readFlatPreference()).toBe(true);
  });

  it('follows the preference stored in the browser', () => {
    writeFlatPreference(true);
    expect(readFlatPreference()).toBe(true);
    writeFlatPreference(false);
    expect(readFlatPreference()).toBe(false);
  });

  it('works for the current visit when the browser refuses the write', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('refused');
    });
    window.history.replaceState(null, '', '/carte#17/43.6/1.49');
    render(<FranceMap />);
    emit('load');
    expect(fake.eases).toEqual([{ pitch: 45 }]);
    fireEvent.click(flatButton());
    expect(flatButton().getAttribute('aria-pressed')).toBe('true');
    expect(fake.pitch).toBe(0);
    fireEvent.click(flatButton());
    expect(flatButton().getAttribute('aria-pressed')).toBe('false');
    expect(fake.eases).toEqual([{ pitch: 45 }, { pitch: 45 }]);
  });

  it('lays the map flat when the command is turned on at zoom 16 or more', () => {
    window.history.replaceState(null, '', '/carte#17/43.6/1.49/0/50');
    render(<FranceMap />);
    emit('load');
    expect(fake.pitch).toBe(50);
    fireEvent.click(flatButton());
    expect(flatButton().getAttribute('aria-pressed')).toBe('true');
    expect(fake.pitch).toBe(0);
    expect(fake.eases).toEqual([]);
  });

  it('restores the automatic view when the command is turned off at zoom 16 or more', () => {
    writeFlatPreference(true);
    window.history.replaceState(null, '', '/carte#17/43.6/1.49');
    render(<FranceMap />);
    emit('load');
    expect(fake.pitch).toBe(0);
    fireEvent.click(flatButton());
    expect(flatButton().getAttribute('aria-pressed')).toBe('false');
    expect(fake.pitch).toBe(45);
    expect(fake.eases).toEqual([{ pitch: 45 }]);
  });

  it('keeps the map flat when the command is turned off below zoom 16', () => {
    fake.zoom = 14;
    writeFlatPreference(true);
    window.history.replaceState(null, '', '/carte#14/43.6/1.49');
    render(<FranceMap />);
    emit('load');
    fireEvent.click(flatButton());
    expect(flatButton().getAttribute('aria-pressed')).toBe('false');
    expect(fake.pitch).toBe(0);
    expect(fake.eases).toEqual([]);
  });

  it('tilts above and lays flat below the zoom 16 threshold, whichever way it is crossed', () => {
    window.history.replaceState(null, '', '/carte');
    render(<FranceMap />);
    emit('load');
    expect(fake.pitch).toBe(0);
    fake.zoom = 15.9;
    emit('zoom');
    emit('moveend');
    expect(fake.pitch).toBe(0);
    fake.zoom = 16;
    emit('zoom');
    emit('moveend');
    expect(fake.pitch).toBe(45);
    expect(fake.eases).toEqual([{ pitch: 45 }]);
    fake.zoom = 15.9;
    emit('zoom');
    emit('moveend');
    expect(fake.pitch).toBe(0);
    expect(fake.eases).toEqual([{ pitch: 45 }]);
    fake.zoom = 17;
    emit('zoom');
    emit('moveend');
    expect(fake.pitch).toBe(45);
    expect(fake.eases).toEqual([{ pitch: 45 }, { pitch: 45 }]);
  });

  it('finishes the automatic tilt when another zoom interrupts it', () => {
    fake.zoom = 15;
    render(<FranceMap />);
    emit('load');
    vi.spyOn(FakeMap.prototype, 'easeTo').mockImplementationOnce(() => {
      fake.pitch = 3;
      emit('pitch');
    });
    fake.zoom = 16;
    emit('zoom');
    emit('moveend');
    expect(fake.pitch).toBe(3);
    fake.zoom = 17;
    emit('zoom');
    emit('moveend');
    expect(fake.pitch).toBe(45);
    fake.pitch = 25;
    emit('pitch');
    fake.zoom = 18;
    emit('zoom');
    emit('moveend');
    expect(fake.pitch).toBe(25);
  });

  it('stays flat across the threshold when the 2D view is forced', () => {
    writeFlatPreference(true);
    window.history.replaceState(null, '', '/carte');
    render(<FranceMap />);
    emit('load');
    fake.zoom = 15.9;
    emit('zoom');
    emit('moveend');
    fake.zoom = 16;
    emit('zoom');
    emit('moveend');
    fake.zoom = 18;
    emit('zoom');
    emit('moveend');
    expect(fake.pitch).toBe(0);
    expect(fake.eases).toEqual([]);
  });

  it('keeps the map flat when a gesture tilts it below zoom 16 or while forced', () => {
    writeFlatPreference(true);
    window.history.replaceState(null, '', '/carte');
    render(<FranceMap />);
    emit('load');
    fake.pitch = 30;
    emit('pitch');
    expect(fake.pitch).toBe(0);
    writeFlatPreference(false);
    fake.zoom = 14;
    fake.pitch = 30;
    emit('pitch');
    expect(fake.pitch).toBe(0);
    fake.zoom = 17;
    fake.pitch = 30;
    emit('pitch');
    expect(fake.pitch).toBe(30);
  });

  it('keeps the tilt when the map moves or zooms at zoom 16 or more', () => {
    window.history.replaceState(null, '', '/carte#17/43.6/1.49/0/60');
    render(<FranceMap />);
    emit('load');
    fake.zoom = 18;
    emit('zoom');
    fake.zoom = 16;
    emit('zoom');
    expect(fake.eases).toEqual([]);
    expect(fake.pitch).toBe(60);
  });
});
