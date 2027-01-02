import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { emit, fake, resetFake } from '../../test/maplibre-fake';
import { FranceMap } from './france-map';
vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: vi.fn<(href: string) => void>() }),
}));

vi.mock('maplibre-gl', () => import('../../test/maplibre-fake'));

const houses = () => screen.getByRole('button', { name: 'Les maisons' });
const neighbourhoods = () =>
  screen.getByRole('button', { name: 'Les quartiers' });

describe('Map views', () => {
  afterEach(() => {
    cleanup();
    resetFake();
    vi.unstubAllGlobals();
    window.history.replaceState(null, '', '/');
  });

  it('changes the legend from France to neighbourhoods and houses', () => {
    const hint = /Zoomez pour voir les bâtiments/;
    render(<FranceMap />);
    emit('load');
    expect(screen.queryByText(hint)).toBeNull();
    fake.zoom = 9;
    emit('zoomend');
    expect(screen.getByText(hint)).toBeDefined();
    fake.zoom = 12;
    emit('zoomend');
    expect(
      screen.getByText('Cliquez sur un quartier pour le découvrir.'),
    ).toBeDefined();
    expect(screen.queryByText(hint)).toBeNull();
    fake.zoom = 14;
    emit('zoomend');
    expect(screen.queryByText(hint)).toBeNull();
  });
  it('waits for the centre tiles before deciding to recenter', () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn<typeof fetch>()
        .mockResolvedValue(new Response(null, { status: 404 })),
    );
    fake.loaded = false;
    render(<FranceMap />);
    fireEvent.click(neighbourhoods());
    expect(fake.eases).toEqual([]);
    emit('load');
    fake.loaded = true;
    fake.features.push({
      properties: {
        code: '310440103',
        name: 'Centre Ancien',
        commune: 'Balma',
      },
    });
    emit('idle');
    expect(fake.eases).toEqual([{ zoom: 12.5 }]);
  });

  it('tracks both zoom thresholds in either direction', () => {
    render(<FranceMap />);
    emit('load');
    for (const zoom of [9.9, 10, 13.99, 14, 16, 12, 5]) {
      fake.zoom = zoom;
      emit('zoom');
      expect(houses().classList.contains('bg-foreground')).toBe(zoom >= 14);
      expect(neighbourhoods().classList.contains('bg-foreground')).toBe(
        zoom >= 10 && zoom < 14,
      );
      expect(houses().getAttribute('aria-pressed')).toBe(String(zoom >= 14));
      expect(neighbourhoods().getAttribute('aria-pressed')).toBe(
        String(zoom >= 10 && zoom < 14),
      );
    }
  });

  it.each([
    [16, 12.5],
    [10, 16],
  ])('keeps the covered centre and pitch from zoom %s', (zoom, target) => {
    fake.zoom = zoom;
    render(<FranceMap />);
    emit('load');
    fake.features.push({
      properties: {
        code: '310440103',
        name: 'Centre Ancien',
        commune: 'Balma',
      },
    });
    fireEvent.click(zoom === 16 ? houses() : neighbourhoods());
    expect(fake.eases).toEqual([]);
    fireEvent.click(zoom === 16 ? neighbourhoods() : houses());
    expect(fake.eases).toEqual([{ zoom: target }]);
  });

  it.each([
    [5, 16],
    [9.9, 12.5],
    [10, 16],
    [17, 12.5],
  ])('returns to Balma from zoom %s to %s outside coverage', (zoom, target) => {
    fake.zoom = zoom;
    render(<FranceMap />);
    emit('load');
    if (zoom < 10)
      fake.features.push({
        properties: {
          code: '310440103',
          name: 'Centre Ancien',
          commune: 'Balma',
        },
      });
    fireEvent.click(target === 16 ? houses() : neighbourhoods());
    expect(fake.eases).toEqual([{ zoom: target, center: [1.50316, 43.61056] }]);
  });

  it('counts hidden labels in the neighbourhood filters and clears both groups', () => {
    render(<FranceMap />);
    emit('load');
    expect(
      screen.getByText("La couleur est l'étiquette énergie."),
    ).toBeDefined();
    fireEvent.click(screen.getByRole('button', { name: 'A' }));
    fireEvent.click(screen.getByRole('button', { name: 'Filtres' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'Avant 1949' }));
    fake.zoom = 12;
    emit('zoomend');
    expect(screen.getByText('7 étiquettes énergie masquées.')).toBeDefined();
    expect(
      screen.queryByRole('group', { name: 'Étiquette énergie' }),
    ).toBeNull();
    fake.zoom = 14;
    emit('zoomend');
    fireEvent.click(screen.getByRole('button', { name: 'B' }));
    fake.zoom = 12;
    emit('zoomend');
    expect(screen.getByText('6 étiquettes énergie masquées.')).toBeDefined();
    fireEvent.click(screen.getByRole('button', { name: 'Tout afficher' }));
    expect(screen.queryByText(/masquée/)).toBeNull();
    expect(window.location.search).toBe('');
    expect(screen.getByRole('checkbox', { name: 'Avant 1949' })).toHaveProperty(
      'checked',
      true,
    );
  });

  it('leaves the empty building warning out of the neighbourhood view', () => {
    window.history.replaceState(null, '', '/carte?dpe=');
    render(<FranceMap />);
    emit('load');
    expect(screen.getByText(/Aucun bâtiment affiché/)).toBeDefined();
    fake.zoom = 13;
    emit('zoomend');
    expect(screen.queryByText(/Aucun bâtiment affiché/)).toBeNull();
  });
});
