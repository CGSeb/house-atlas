import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { complete, details, show } from '../../../../test/permit-reading';

afterEach(cleanup);

function select(name: RegExp, value: string, explanation: string) {
  const button = screen.getByRole('button', { name });
  expect(button.textContent).toContain(value);
  fireEvent.click(button);
  expect(button.getAttribute('aria-pressed')).toBe('true');
  expect(screen.getByText(explanation, { selector: 'div' })).toBeDefined();
}

it('opens on the roof and explains the facade and group figures', () => {
  expect.hasAssertions();
  show([], {
    building: {
      ...details,
      roofMaterials: ['tile', 'other'],
      wallMaterials: ['agglomerate', 'concrete'],
      levelCount: 2,
      height: 5.7,
      socialHousing: { dwellingCount: 10, hasAccessibleDwelling: true },
    },
  });
  expect(
    screen.getByRole('button', { name: /Toit/, pressed: true }),
  ).toBeDefined();
  select(
    /Toit/,
    'Tuiles et autre matériau',
    'Les matériaux du toit, selon les fichiers fonciers. Les fichiers fonciers ne précisent pas lequel.',
  );
  select(
    /Murs/,
    'Aggloméré (parpaings) et béton',
    'Les matériaux des murs, selon les fichiers fonciers.',
  );
  select(/Niveaux/, '2 niveaux', 'Un rez-de-chaussée et un étage.');
  select(
    /Hauteur/,
    'Environ 6 m',
    'La hauteur du bâtiment de l’adresse, arrondie au mètre.',
  );
  select(
    /Logements/,
    '24 logements',
    'Le nombre de logements recensés par les fichiers fonciers. Dont 10 logements sociaux.',
  );
});

it('explains an unknown total and rejects an implausible height', () => {
  expect.hasAssertions();
  show([], {
    building: {
      ...details,
      height: 8,
      dwellingCount: null,
      socialHousing: { dwellingCount: 12, hasAccessibleDwelling: null },
    },
  });
  select(
    /Hauteur/,
    'Non renseignée',
    'Cette source ne donne pas cette information.',
  );
  select(
    /Logements/,
    'Non renseigné',
    'Cette source ne donne pas le nombre total de logements. 12 logements sociaux recensés.',
  );
  select(
    /Niveaux/,
    '6 niveaux',
    'Un rez-de-chaussée et 5 étages. Le dessin en montre 3.',
  );
});

it('distinguishes plain ground, zero dwellings and an unspecified material', () => {
  expect.hasAssertions();
  show([], {
    building: {
      ...details,
      levelCount: 1,
      dwellingCount: 0,
      wallMaterials: ['other'],
    },
  });
  select(/Niveaux/, '1 niveau', 'De plain-pied.');
  select(
    /Logements/,
    'Aucun recensé',
    'Le nombre de logements recensés par les fichiers fonciers.',
  );
  select(
    /Murs/,
    'Autre matériau',
    'Le matériau des murs, selon les fichiers fonciers. Les fichiers fonciers ne précisent pas lequel.',
  );
});

it.each([
  [
    [],
    0,
    'Parcelle inconnue',
    'Parcelle inconnue : les autorisations d’urbanisme ne peuvent pas être recherchées.',
  ],
  [
    [],
    1,
    'Aucune repérée depuis 2013',
    'Aucune autorisation d’urbanisme repérée sur cette parcelle depuis 2013.',
  ],
  [
    [complete],
    1,
    '1 depuis 2013',
    'Permis de construire, accordé le 09/10/2020. Le détail est plus bas.',
  ],
  [
    [complete, complete],
    1,
    '2 depuis 2013',
    'La plus récente : permis de construire, accordé le 09/10/2020. La liste est plus bas.',
  ],
  [
    [{ ...complete, authorizedOn: null }],
    1,
    '1 depuis 2013',
    'La liste est plus bas.',
  ],
])('summarises permits %#', (permits, parcelCount, value, explanation) => {
  expect.hasAssertions();
  show(permits, { parcelCount });
  select(/Autorisations/, value, explanation);
});

it.each(['Toit', 'Murs', 'Niveaux', 'Hauteur', 'Logements'])(
  'explains missing %s',
  (name) => {
    expect.hasAssertions();
    show([], {
      building: {
        ...details,
        wallMaterials: [],
        roofMaterials: [],
        height: null,
        levelCount: null,
        dwellingCount: null,
      },
    });
    select(
      new RegExp(name),
      name === 'Toit' || name === 'Murs'
        ? 'Matériau non renseigné'
        : 'Non renseigné',
      'Cette source ne donne pas cette information.',
    );
  },
);

it('reports a social count above the known total separately', () => {
  show([], {
    building: {
      ...details,
      dwellingCount: 10,
      socialHousing: { dwellingCount: 12, hasAccessibleDwelling: true },
    },
  });
  select(
    /Logements/,
    '10 logements',
    'Le nombre de logements recensés par les fichiers fonciers. 12 logements sociaux recensés.',
  );
  expect(screen.queryByText(/Dont 12 logements sociaux/)).toBeNull();
});
