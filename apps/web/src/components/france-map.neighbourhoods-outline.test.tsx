import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { emit, fake, resetFake } from '../../test/maplibre-fake';
import { FranceMap } from './france-map';
vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: vi.fn<(href: string) => void>() }),
}));

vi.mock('maplibre-gl', () => import('../../test/maplibre-fake'));

describe('FranceMap neighbourhoods outline', () => {
  afterEach(() => {
    cleanup();
    resetFake();
    vi.unstubAllGlobals();
    window.history.replaceState(null, '', '/');
  });

  it('draws the neighbourhoods as a ground outline only, and thickens the line when selected', async () => {
    vi.stubGlobal('fetch', () => new Promise(() => undefined));
    render(<FranceMap />);
    emit('load');
    expect(fake.layers).not.toContain('neighbourhoods-relief');
    expect(fake.layerPaints.get('neighbourhoods-fill')).toEqual({
      'fill-opacity': 0,
    });
    expect(fake.layerPaints.get('neighbourhoods-outline')).toEqual({
      'line-color': '#1c2b30',
      'line-width': 1.5,
    });
    expect(fake.layerPaints.get('neighbourhoods-selected')).toEqual({
      'line-color': '#1c2b30',
      'line-width': 5,
    });
    fake.features.push({
      properties: {
        code: '310440103',
        name: 'Centre Ancien',
        commune: 'Balma',
      },
    });
    const paints = fake.paints.length;
    emit('click');
    expect(
      await screen.findByRole('region', { name: 'Quartier sélectionné' }),
    ).toBeDefined();
    expect(fake.paints).toHaveLength(paints);
    expect(fake.filters.at(-1)).toEqual({
      id: 'neighbourhoods-selected',
      filter: ['==', ['get', 'code'], '310440103'],
    });
  });
});
