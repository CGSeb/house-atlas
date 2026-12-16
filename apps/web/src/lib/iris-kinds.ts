import type { IrisKind } from '@house-atlas/shared';

export function sparselyInhabitedNote(kind: IrisKind): string | null {
  switch (kind) {
    case 'activity':
      return 'Ce quartier est une zone d’activités : il accueille surtout des entreprises et compte peu d’habitants.';
    case 'various':
      return 'Ce quartier est une grande zone peu habitée (parc, bois, zone portuaire…).';
    case 'housing':
    case 'wholeCommune':
    case null:
      return null;
  }
}
