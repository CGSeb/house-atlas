import { describe, expect, it } from 'vitest';
import { withDuckDb } from '../duckdb.ts';
import { sphereDistance, titleCase } from './zone.ts';

const select = (expression: string): Promise<unknown> =>
  withDuckDb(async (connection) => {
    const reader = await connection.runAndReadAll(
      `SELECT ${expression} AS value`,
    );
    return reader.getRowObjectsJS()[0]?.['value'];
  });

describe('sphereDistance', () => {
  it('measures a tenth of a degree of latitude as PostGIS does on its sphere', async () => {
    const distance = await select(
      sphereDistance({ lon: '1.0', lat: '43.0' }, { lon: '1.0', lat: '43.1' }),
    );
    expect(distance).toBeCloseTo(11_119.51, 1);
  });

  it('measures nothing between a position and itself', async () => {
    const distance = await select(
      sphereDistance({ lon: '1.5', lat: '43.6' }, { lon: '1.5', lat: '43.6' }),
    );
    expect(distance).toBe(0);
  });
});

describe('titleCase', () => {
  it('capitalizes each word, also after a hyphen', async () => {
    await expect(select(titleCase("'LABÈGE INNOPOLE'"))).resolves.toBe(
      'Labège Innopole',
    );
    await expect(
      select(titleCase("'MONTRÉJEAU-GOURDAN POLIGNAN'")),
    ).resolves.toBe('Montréjeau-Gourdan Polignan');
  });
});
