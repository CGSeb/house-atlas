import type {
  DwellingBuildingDetails,
  DwellingPermit,
} from '@house-atlas/shared';
import { cleanup, render, screen, within } from '@testing-library/react';
import { BuildingBlock } from '../src/app/habitations/_components/building-block';

export const TITLE = 'Autorisations d’urbanisme';
export const PARCEL_NOTE =
  'Une autorisation porte sur la parcelle, pas forcément sur ce bâtiment. L’avancement vient des déclarations du demandeur : un projet autorisé a pu être construit ou abandonné.';
export const SCOPE =
  'Les extensions de maison sans nouveau logement, les piscines et les ravalements ne sont en principe pas recensés ici. Une autorisation que la source ne relie pas à une parcelle précise n’apparaît pas.';
export const SCOPE_NOTE = `${SCOPE} Le dossier d’une autorisation se consulte en mairie.`;

export const details: DwellingBuildingDetails = {
  groupBuildingCount: 1,
  usage: 'collectiveHousing',
  constructionYear: 1970,
  wallMaterials: ['concrete'],
  roofMaterials: ['tile'],
  levelCount: 6,
  height: 18,
  dwellingCount: 24,
  renewablePotential: null,
  electricity: null,
  heritage: null,
  socialHousing: null,
  heatNetwork: null,
};

const source = {
  title: 'Sources' as const,
  name: 'RNB, BDNB (CSTB)',
  date: undefined,
  details: [],
};

export const complete: DwellingPermit = {
  number: 'PC03104420C0039',
  kind: 'building',
  authorizedOn: '2020-10-09',
  nature: 'newConstruction',
  createdDwellings: 12,
  createdHousingArea: 169,
  createdPremisesArea: 460,
  progress: 'completed',
  link: 'address',
};

export const bare: DwellingPermit = {
  ...complete,
  nature: null,
  createdDwellings: null,
  createdHousingArea: null,
  createdPremisesArea: null,
  progress: null,
  link: 'parcel',
};

export function show(
  permits: DwellingPermit[],
  {
    rnbId = '1K3ZEF251TEQ',
    building = details,
    parcelCount = 1,
  }: {
    rnbId?: string | null;
    building?: DwellingBuildingDetails | null;
    parcelCount?: number;
  } = {},
) {
  render(
    <BuildingBlock
      rnbId={rnbId}
      details={building}
      permits={permits}
      parcelCount={parcelCount}
      source={source}
    />,
  );
}

export function group(): HTMLElement {
  const container = screen.getByRole('heading', { level: 3, name: TITLE })
    .parentElement?.parentElement;
  if (container == null) throw new Error('No permits group');
  return container;
}

export const permitCards = (): HTMLElement[] =>
  within(group()).queryAllByRole('listitem');

export const cardTexts = (item: HTMLElement | undefined): string[] =>
  [...(item?.querySelectorAll('span') ?? [])]
    .slice(1)
    .map(({ textContent }) => textContent);

export const onlyCard = (permit: DwellingPermit): string[] => {
  show([permit]);
  const texts = cardTexts(permitCards()[0]);
  cleanup();
  return texts;
};

export const numbered = (count: number): DwellingPermit[] =>
  Array.from({ length: count }, (_, index) => ({
    ...bare,
    number: `PC031044200${String(index).padStart(4, '0')}`,
  }));
