import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { emit, fake, resetFake } from '../../test/maplibre-fake';
import { DPE_LETTERS } from '@/lib/energy-labels';
import { FranceMap } from '../components/france-map';

vi.mock('maplibre-gl', () => import('../../test/maplibre-fake'));

const building = {
  rnbId: '1K3ZEF251TEQ',
  energyLabel: 'D',
  constructionYear: 2000,
  height: 7.5,
  levelCount: 2,
  diagnosisDate: null,
  usage: null,
  addresses: [
    {
      id: '31044_0329_00012',
      label: '12 Rue Floréal, 31130 Balma',
      rnbId: '1K3ZEF251TEQ',
      longitude: 1.5,
      latitude: 43.6,
    },
  ],
};

function stubBuildingApi(): void {
  const fetchMock = vi
    .fn<typeof fetch>()
    .mockImplementation((url) =>
      Promise.resolve(
        Response.json(
          typeof url === 'string' && url.startsWith('/buildings/')
            ? building
            : { suggestions: [] },
        ),
      ),
    );
  vi.stubGlobal('fetch', fetchMock);
}

function feature(energyLabel: string | null, rnbId = '1K3ZEF251TEQ'): unknown {
  return {
    properties: {
      rnb_id: rnbId,
      energy_label: energyLabel,
      render_height: 7.5,
    },
    geometry: {
      type: 'Polygon',
      coordinates: [
        [
          [1.499, 43.599],
          [1.501, 43.599],
          [1.501, 43.601],
          [1.499, 43.601],
        ],
      ],
    },
  };
}

function letters(): HTMLSpanElement[] {
  return [
    ...screen
      .getByRole('region', { name: 'Carte de France' })
      .querySelectorAll<HTMLSpanElement>('span[data-rnb-id]'),
  ];
}

describe('DPE letters on the map', () => {
  afterEach(() => {
    cleanup();
    resetFake();
    vi.unstubAllGlobals();
  });

  it('shows one letter per drawn building with a label', () => {
    stubBuildingApi();
    fake.size = { width: 800, height: 600 };
    fake.features = [feature('D')];
    render(<FranceMap />);
    emit('idle');
    expect(letters().map((button) => button.textContent)).toEqual(['D']);
  });

  it('shows every letter from A to G', () => {
    stubBuildingApi();
    fake.size = { width: 800, height: 600 };
    fake.features = DPE_LETTERS.map((letter) =>
      feature(letter, `RNB-${letter}`),
    );
    render(<FranceMap />);
    emit('idle');
    expect(letters().map((label) => label.textContent)).toEqual([
      ...DPE_LETTERS,
    ]);
  });

  it('shows no letter for a building without a label', () => {
    stubBuildingApi();
    fake.size = { width: 800, height: 600 };
    fake.features = [feature(null)];
    render(<FranceMap />);
    emit('idle');
    expect(letters()).toHaveLength(0);
  });

  it('shows no letter below the zoom of the buildings', () => {
    stubBuildingApi();
    fake.size = { width: 800, height: 600 };
    fake.zoom = 13;
    fake.features = [feature('D')];
    render(<FranceMap />);
    emit('idle');
    expect(letters()).toHaveLength(0);
  });

  it('hides the letters while the map moves and shows them again at rest', () => {
    stubBuildingApi();
    fake.size = { width: 800, height: 600 };
    fake.features = [feature('D')];
    render(<FranceMap />);
    emit('idle');
    expect(letters()[0]?.style.visibility).toBe('visible');
    emit('movestart');
    expect(letters()[0]?.style.visibility).toBe('hidden');
    emit('moveend');
    expect(letters()[0]?.style.visibility).toBe('visible');
  });

  it('leaves the letters click-through so the map keeps its gestures', () => {
    stubBuildingApi();
    fake.size = { width: 800, height: 600 };
    fake.features = [feature('D')];
    render(<FranceMap />);
    emit('idle');
    expect(letters()[0]?.style.pointerEvents).toBe('none');
  });
});
