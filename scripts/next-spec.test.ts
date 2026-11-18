import { describe, expect, it } from 'vitest';
import { availableSpecs } from './next-spec.ts';

const spec = (id: string, status: string, dependsOn: string) => ({
  file: `${id}-name.md`,
  text: `# ${id} · Name\n\nStatut : ${status}\nDépend de : ${dependsOn}\n`,
});

const ids = (...specs: ReturnType<typeof spec>[]): string[] =>
  availableSpecs(specs).map(({ id }) => id);

describe('availableSpecs', () => {
  it('keeps ready specs without dependency, in order', () => {
    expect(
      ids(spec('001', 'prêt', 'rien'), spec('003', 'prêt', 'rien')),
    ).toEqual(['001', '003']);
  });

  it('waits for every dependency to be done', () => {
    expect(
      ids(
        spec('001', 'prêt', 'rien'),
        spec('002', 'prêt', '001'),
        spec('003', 'fait', 'rien'),
        spec('004', 'prêt', '003'),
        spec('005', 'prêt', '001, 003'),
      ),
    ).toEqual(['001', '004']);
  });

  it('skips ideas, blocked and finished specs', () => {
    expect(
      ids(
        spec('001', 'idée', 'rien'),
        spec('002', 'bloqué', 'rien'),
        spec('003', 'fait', 'rien'),
      ),
    ).toEqual([]);
  });

  it('gives the title and the path', () => {
    expect(availableSpecs([spec('001', 'prêt', 'rien')])).toEqual([
      {
        id: '001',
        file: 'docs/product/specs/001-name.md',
        title: '001 · Name',
      },
    ]);
  });
});
