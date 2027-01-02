import { cleanup, render, screen } from '@testing-library/react';
import { Activity } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { emit, fake, resetFake } from '../../test/maplibre-fake';
import { FranceMap } from './france-map';
vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: vi.fn<(href: string) => void>() }),
}));

vi.mock('maplibre-gl', () => import('../../test/maplibre-fake'));

afterEach(() => {
  cleanup();
  resetFake();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  window.history.replaceState(null, '', '/');
});

describe('FranceMap position', () => {
  it('does not bring back a stale position when the map is shown again', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(Response.json({}))),
    );
    window.history.replaceState(null, '', '/#14/43.6/1.44');
    const view = (mode: 'visible' | 'hidden') => (
      <Activity mode={mode}>
        <FranceMap />
      </Activity>
    );
    const { rerender } = render(view('visible'));
    vi.runOnlyPendingTimers();
    rerender(view('hidden'));
    rerender(view('visible'));
    expect(fake.hashes.at(-1)).toBe('');
  });

  it('forgets the selection that the URL no longer carries when the map is shown again', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(new Response(null, { status: 502 }))),
    );
    window.history.replaceState(null, '', '/?quartier=310440103#14/43.6/1.44');
    const view = (mode: 'visible' | 'hidden') => (
      <Activity mode={mode}>
        <FranceMap />
      </Activity>
    );
    const { rerender } = render(view('visible'));
    await screen.findByRole('region', { name: 'Quartier sélectionné' });
    rerender(view('hidden'));
    window.history.replaceState(null, '', '/#14/43.6/1.45');
    rerender(view('visible'));
    expect(
      screen.queryByRole('region', { name: 'Quartier sélectionné' }),
    ).toBeNull();
  });

  it('highlights the same commune again when the map is shown again', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(new Response(null, { status: 502 }))),
    );
    window.history.replaceState(null, '', '/?commune=31044#11/43.6/1.5');
    const view = (mode: 'visible' | 'hidden') => (
      <Activity mode={mode}>
        <FranceMap />
      </Activity>
    );
    const { rerender } = render(view('visible'));
    await screen.findByRole('region', { name: 'Commune sélectionnée' });
    rerender(view('hidden'));
    window.history.replaceState(null, '', '/?commune=31044#11/43.6/1.5');
    rerender(view('visible'));
    fake.layerFilters.clear();
    emit('load');
    expect(fake.layerFilters.get('communes-selected')).toEqual([
      '==',
      ['get', 'code'],
      '31044',
    ]);
  });
});
