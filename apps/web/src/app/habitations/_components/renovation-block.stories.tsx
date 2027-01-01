import type {
  BuildingHeritage,
  BuildingHeatNetwork,
  DwellingBuildingDetails,
  RenewablePotential,
} from '@house-atlas/shared';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { RenovationBlock } from './renovation-block';

const favourable: RenewablePotential = {
  solarThermal: { verdict: 'favourable' },
  probeGeothermal: { verdict: 'favourable', minorGeothermal: 'eligible' },
  aquiferGeothermal: {
    verdict: 'favourable',
    minorGeothermal: 'eligible',
    potential: 'high',
    wellSpace: true,
  },
};

const details = (
  renewablePotential: RenewablePotential | null,
  groupBuildingCount = 1,
  heritage: BuildingHeritage | null = null,
  heatNetwork: BuildingHeatNetwork | null = null,
): DwellingBuildingDetails => ({
  groupBuildingCount,
  usage: 'individualHousing',
  constructionYear: 1962,
  wallMaterials: ['brick'],
  roofMaterials: ['tile'],
  levelCount: 2,
  height: 6,
  dwellingCount: 1,
  renewablePotential,
  electricity: null,
  heritage,
  socialHousing: null,
  heatNetwork,
});

const meta: Meta<typeof RenovationBlock> = {
  component: RenovationBlock,
  parameters: { layout: 'padded' },
  globals: { viewport: { value: 'wide', isRotated: false } },
  args: {
    rnbId: '29SEZFRXTAXT',
    building: 'house',
    source: {
      title: 'Source',
      name: 'BDNB (CSTB)',
      date: '18/11/2026',
      details: [
        'BDNB (CSTB), à partir des études BatEnR du Cerema (cadastre solaire, données géothermiques du BRGM), de France Chaleur Urbaine, des données locales de l’énergie (SDES), de la base Mérimée (ministère de la Culture) et du Géoportail de l’urbanisme',
      ],
    },
  },
};

export default meta;

type Story = StoryObj<typeof RenovationBlock>;

const PHONE = { viewport: { value: 'phone', isRotated: false } };
const phone = (story: Story): Story => ({ ...story, globals: PHONE });

export const Favourable: Story = { args: { details: details(favourable) } };
export const FavourablePhone: Story = phone(Favourable);

export const AquiferWithoutRoomForWells: Story = {
  args: {
    details: details({
      solarThermal: { verdict: 'favourable' },
      probeGeothermal: {
        verdict: 'favourable',
        minorGeothermal: 'expertOpinion',
      },
      aquiferGeothermal: {
        verdict: 'unfavourable',
        minorGeothermal: 'expertOpinion',
        potential: 'medium',
        wellSpace: false,
      },
    }),
  },
};
export const AquiferWithoutRoomForWellsPhone: Story = phone(
  AquiferWithoutRoomForWells,
);

export const WeakAquifer: Story = {
  args: {
    details: details({
      solarThermal: { verdict: 'unfavourable' },
      probeGeothermal: {
        verdict: 'unfavourable',
        minorGeothermal: 'ineligible',
      },
      aquiferGeothermal: {
        verdict: 'unfavourable',
        minorGeothermal: 'ineligible',
        potential: 'low',
        wellSpace: true,
      },
    }),
  },
};
export const WeakAquiferPhone: Story = phone(WeakAquifer);

export const UnknownAquifer: Story = {
  args: {
    details: details({
      ...favourable,
      aquiferGeothermal: {
        verdict: 'unknown',
        minorGeothermal: 'eligible',
        potential: 'unknown',
        wellSpace: null,
      },
    }),
  },
};
export const UnknownAquiferPhone: Story = phone(UnknownAquifer);

export const MissingVerdicts: Story = {
  args: {
    details: details({
      solarThermal: { verdict: null },
      probeGeothermal: { verdict: null, minorGeothermal: null },
      aquiferGeothermal: {
        verdict: null,
        minorGeothermal: null,
        potential: null,
        wellSpace: null,
      },
    }),
  },
};
export const MissingVerdictsPhone: Story = phone(MissingVerdicts);

export const AttachedBuildings: Story = {
  args: { details: details(favourable, 3) },
};
export const AttachedBuildingsPhone: Story = phone(AttachedBuildings);

export const WithoutRenewableIndication: Story = {
  args: { details: details(null) },
};
export const WithoutRenewableIndicationPhone: Story = phone(
  WithoutRenewableIndication,
);

export const MissingFromTheBdnb: Story = { args: { details: null } };
export const MissingFromTheBdnbPhone: Story = phone(MissingFromTheBdnb);

export const WithoutBuilding: Story = {
  args: { rnbId: null, details: null },
};
export const WithoutBuildingPhone: Story = phone(WithoutBuilding);

export const HistoricMonument: Story = {
  args: {
    details: details(favourable, 1, {
      monumentStatus: 'monument',
      monument: { name: 'Château de Thégra', distance: null },
      planHeritage: false,
    }),
  },
};
export const HistoricMonumentPhone: Story = phone(HistoricMonument);

export const MonumentSurroundingsAndPlanHeritage: Story = {
  args: {
    details: details(favourable, 1, {
      monumentStatus: 'surroundings',
      monument: { name: 'eglise saint-roch', distance: 88 },
      planHeritage: true,
    }),
  },
};
export const MonumentSurroundingsAndPlanHeritagePhone: Story = phone(
  MonumentSurroundingsAndPlanHeritage,
);

export const MonumentSurroundingsWithoutName: Story = {
  args: {
    details: details(favourable, 1, {
      monumentStatus: 'surroundings',
      monument: null,
      planHeritage: false,
    }),
  },
};
export const MonumentSurroundingsWithoutNamePhone: Story = phone(
  MonumentSurroundingsWithoutName,
);

export const PlanHeritageOnly: Story = {
  args: {
    details: details(favourable, 1, {
      monumentStatus: null,
      monument: null,
      planHeritage: true,
    }),
  },
};
export const PlanHeritageOnlyPhone: Story = phone(PlanHeritageOnly);

export const ConnectedNetworkAndMonument: Story = {
  args: {
    details: details(
      favourable,
      1,
      {
        monumentStatus: 'monument',
        monument: { name: 'Château de Thégra', distance: null },
        planHeritage: false,
      },
      { distance: 'connected', planned: false, priorityArea: false },
    ),
  },
};
export const ConnectedNetworkAndMonumentPhone: Story = phone(
  ConnectedNetworkAndMonument,
);

export const HeritageWithoutRenewableIndication: Story = {
  args: {
    details: details(null, 3, {
      monumentStatus: 'surroundings',
      monument: { name: 'Château de Thégra', distance: 4 },
      planHeritage: true,
    }),
  },
};
export const HeritageWithoutRenewableIndicationPhone: Story = phone(
  HeritageWithoutRenewableIndication,
);
