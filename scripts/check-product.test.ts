import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { checkSaleUsage, checkSpecs } from './check-product.ts';

const SPEC = `# 001 · Recherche

Statut : prêt
Dépend de : rien

## Objectif utilisateur

Trouver une adresse.

## Critères d'acceptation

- [ ] Une adresse se trouve.

## Données

BAN.

## Preuve attendue

Une fiche verify.

## Hors périmètre

Rien.
`;

describe('checkSpecs', () => {
  it('accepts a complete spec', () => {
    expect(checkSpecs([{ file: '001-recherche.md', text: SPEC }])).toEqual([]);
  });

  it('reports a wrong status, a missing section and an unknown dependency', () => {
    const text = SPEC.replace('Statut : prêt', 'Statut : urgent')
      .replace('Dépend de : rien', 'Dépend de : 009')
      .replace('## Données\n\nBAN.\n\n', '');
    const problems = checkSpecs([{ file: '001-recherche.md', text }]).join(
      '\n',
    );
    expect(problems).toContain('`Statut :` must be one of');
    expect(problems).toContain('unknown spec 009');
    expect(problems).toContain('its sections must be');
  });
});

describe('checkSaleUsage', () => {
  let root: string;

  const write = (path: string, text: string): void => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  };

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'product-'));
  });

  afterEach(() => {
    rmSync(root, { recursive: true, force: true });
  });

  it('refuses sales read by the front or another API feature', () => {
    write('apps/web/src/lib/sales.ts', 'fetch("/property_sale")');
    write('apps/api/src/dwelling/dwelling.service.ts', 'propertySale');
    expect(checkSaleUsage(root)).toHaveLength(2);
  });

  it('accepts the schema and the neighbourhood aggregates', () => {
    write('apps/api/src/db/schema.ts', 'propertySale');
    write(
      'apps/api/src/neighbourhood-prices/neighbourhood-prices.service.ts',
      'propertySale',
    );
    expect(checkSaleUsage(root)).toEqual([]);
  });
});
