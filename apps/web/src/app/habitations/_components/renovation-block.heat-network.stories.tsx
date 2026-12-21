import type {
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

const withHeatNetwork = (
  heatNetwork: BuildingHeatNetwork | null,
  renewablePotential: RenewablePotential | null = favourable,
  groupBuildingCount = 1,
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
  heritage: null,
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
export const HeatNetworkConnected: Story = {
  args: {
    details: withHeatNetwork({
      distance: 'connected',
      planned: false,
      priorityArea: false,
    }),
  },
};

export const HeatNetworkConnectedInPriorityArea: Story = {
  args: {
    details: withHeatNetwork({
      distance: 'connected',
      planned: null,
      priorityArea: true,
    }),
  },
};

export const HeatNetworkExistingNearby: Story = {
  args: {
    details: withHeatNetwork({
      distance: 'under100m',
      planned: false,
      priorityArea: false,
    }),
  },
};

export const HeatNetworkPlanned: Story = {
  args: {
    details: withHeatNetwork({
      distance: 'from200To400m',
      planned: true,
      priorityArea: false,
    }),
  },
};

export const HeatNetworkOfUnknownState: Story = {
  args: {
    details: withHeatNetwork({
      distance: 'from100To200m',
      planned: null,
      priorityArea: false,
    }),
  },
};

export const HeatNetworkPriorityArea: Story = {
  args: {
    details: withHeatNetwork({
      distance: 'from100To200m',
      planned: false,
      priorityArea: true,
    }),
  },
};

export const HeatNetworkPriorityAreaAtUnknownDistance: Story = {
  args: {
    details: withHeatNetwork({
      distance: null,
      planned: null,
      priorityArea: true,
    }),
  },
};

export const NoHeatNetworkIdentified: Story = {
  args: { details: withHeatNetwork(null) },
};

export const HeatNetworkOnlyInAttachedBuildings: Story = {
  args: {
    details: withHeatNetwork(
      { distance: 'over400m', planned: true, priorityArea: true },
      null,
      3,
    ),
  },
};
export const HeatNetworkConnectedPhone: Story = phone(HeatNetworkConnected);
export const HeatNetworkConnectedInPriorityAreaPhone: Story = phone(
  HeatNetworkConnectedInPriorityArea,
);
export const HeatNetworkExistingNearbyPhone: Story = phone(
  HeatNetworkExistingNearby,
);
export const HeatNetworkPlannedPhone: Story = phone(HeatNetworkPlanned);
export const HeatNetworkOfUnknownStatePhone: Story = phone(
  HeatNetworkOfUnknownState,
);
export const HeatNetworkPriorityAreaPhone: Story = phone(
  HeatNetworkPriorityArea,
);
export const HeatNetworkPriorityAreaAtUnknownDistancePhone: Story = phone(
  HeatNetworkPriorityAreaAtUnknownDistance,
);
export const NoHeatNetworkIdentifiedPhone: Story = phone(
  NoHeatNetworkIdentified,
);
export const HeatNetworkOnlyInAttachedBuildingsPhone: Story = phone(
  HeatNetworkOnlyInAttachedBuildings,
);
