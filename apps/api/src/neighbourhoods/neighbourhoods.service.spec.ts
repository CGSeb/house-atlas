import { NotFoundException } from '@nestjs/common';
import { NeighbourhoodSchema } from '@house-atlas/shared';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { NeighbourhoodsService } from './neighbourhoods.service.js';

const zone = {
  code: '310440103',
  name: 'Centre Ancien',
  communeCode: '31044',
  communeName: 'Balma',
  buildings: 953,
};

const typed = (kind: string, heatIntensity: string | null = null) => ({
  ...zone,
  kind,
  heatIntensity,
});

interface Group {
  energyLabel: string | null;
  constructionYear: number | null;
  diagnoses: number;
}

function serviceFinding(zones: unknown[], groups: Group[]) {
  const where = vi.fn<() => Promise<unknown[]>>().mockResolvedValue(zones);
  const from = vi.fn<() => unknown>().mockReturnValue({ where });
  const execute = vi.fn<() => Promise<unknown>>().mockResolvedValue({
    rows: groups.map((group) => ({
      energy_label: group.energyLabel,
      construction_year: group.constructionYear,
      diagnoses: String(group.diagnoses),
    })),
  });
  const db = {
    select: vi.fn<() => unknown>().mockReturnValue({ from }),
    execute,
  };
  return {
    service: new NeighbourhoodsService(db as unknown as NodePgDatabase),
    execute,
  };
}

describe('NeighbourhoodsService', () => {
  it('counts the diagnoses of a neighbourhood by energy label and construction period', async () => {
    const { service } = serviceFinding(
      [typed('H')],
      [
        { energyLabel: 'C', constructionYear: 1948, diagnoses: 2 },
        { energyLabel: 'C', constructionYear: 1949, diagnoses: 3 },
        { energyLabel: 'D', constructionYear: 2000, diagnoses: 1 },
        { energyLabel: 'A', constructionYear: 2013, diagnoses: 4 },
        { energyLabel: 'B', constructionYear: null, diagnoses: 5 },
        { energyLabel: null, constructionYear: 2012, diagnoses: 6 },
      ],
    );

    const neighbourhood = await service.findOne('310440103');

    expect(NeighbourhoodSchema.parse(neighbourhood)).toEqual(neighbourhood);
    expect(neighbourhood).toMatchObject(zone);
    expect(neighbourhood.energyLabels).toEqual({
      diagnoses: 15,
      counts: [
        { label: 'A', count: 4 },
        { label: 'B', count: 5 },
        { label: 'C', count: 5 },
        { label: 'D', count: 1 },
        { label: 'E', count: 0 },
        { label: 'F', count: 0 },
        { label: 'G', count: 0 },
      ],
    });
    expect(neighbourhood.constructionPeriods).toEqual({
      diagnoses: 16,
      counts: [
        { from: null, to: 1948, count: 2 },
        { from: 1949, to: 1974, count: 3 },
        { from: 1975, to: 2000, count: 1 },
        { from: 2001, to: 2012, count: 6 },
        { from: 2013, to: null, count: 4 },
      ],
    });
  });

  it('says that a neighbourhood without diagnosis rests on none', async () => {
    const { service } = serviceFinding([typed('H')], []);

    const neighbourhood = await service.findOne('310440103');

    expect(neighbourhood.energyLabels.diagnoses).toBe(0);
    expect(neighbourhood.constructionPeriods.diagnoses).toBe(0);
  });

  it.each([
    ['H', 'housing'],
    ['A', 'activity'],
    ['D', 'various'],
    ['Z', 'wholeCommune'],
    ['X', null],
  ])('names a neighbourhood of Insee type %s', async (kind, expected) => {
    const { service } = serviceFinding([typed(kind)], []);

    const neighbourhood = await service.findOne('310440103');

    expect(NeighbourhoodSchema.parse(neighbourhood)).toEqual(neighbourhood);
    expect(neighbourhood.kind).toBe(expected);
  });

  it('gives no heat island to a neighbourhood outside the studied areas', async () => {
    const { service } = serviceFinding([typed('H')], []);

    const neighbourhood = await service.findOne('310440103');

    expect(neighbourhood.heatIsland).toBeNull();
  });

  it.each([
    ['0.0', 0, 'low'],
    ['6.4', 6.4, 'low'],
    ['6.5', 6.5, 'medium'],
    ['7.4', 7.4, 'medium'],
    ['7.5', 7.5, 'high'],
    ['10.1', 10.1, 'high'],
  ])(
    'ranks a rounded heat island of %s °C',
    async (rounded, intensity, level) => {
      const { service } = serviceFinding([typed('A', rounded)], []);

      const neighbourhood = await service.findOne('310440103');

      expect(NeighbourhoodSchema.parse(neighbourhood)).toEqual(neighbourhood);
      expect(neighbourhood.heatIsland).toEqual({ intensity, level });
    },
  );

  it('reports an unknown neighbourhood without counting its diagnoses', async () => {
    const { service, execute } = serviceFinding([], []);

    await expect(service.findOne('310449999')).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(execute).not.toHaveBeenCalled();
  });
});
