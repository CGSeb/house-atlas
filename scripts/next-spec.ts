import { join } from 'node:path';
import { type SpecFile, readSpecs, specField } from './check-product.ts';

export interface AvailableSpec {
  id: string;
  file: string;
  title: string;
}

const specId = ({ file }: SpecFile): string => file.slice(0, 3);

function dependencies(spec: SpecFile): string[] {
  return (specField(spec.text, 'Dépend de') ?? '')
    .split(',')
    .map((value) => value.trim())
    .filter((value) => value !== '' && value !== 'rien');
}

/** Ready specs whose dependencies are all done, in their numbered order. */
export function availableSpecs(specs: readonly SpecFile[]): AvailableSpec[] {
  const done = new Set(
    specs
      .filter(({ text }) => specField(text, 'Statut') === 'fait')
      .map(specId),
  );
  return specs
    .filter(({ text }) => specField(text, 'Statut') === 'prêt')
    .filter((spec) => dependencies(spec).every((id) => done.has(id)))
    .map((spec) => ({
      id: specId(spec),
      file: `docs/product/specs/${spec.file}`,
      title: spec.text.split('\n')[0]?.replace(/^# /, '') ?? spec.file,
    }));
}

if (import.meta.main) {
  const specs = readSpecs(join(import.meta.dirname, '..'));
  process.stdout.write(`${JSON.stringify(availableSpecs(specs), null, 2)}\n`);
}
