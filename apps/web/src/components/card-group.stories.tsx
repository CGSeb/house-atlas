import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import {
  Activity,
  BusFront,
  Radiation,
  TrainFront,
  TrainFrontTunnel,
  TriangleAlert,
} from 'lucide-react';
import { CardGroup } from './card-group';
import { FactCard } from './fact-card';
import { TransitLines } from './transit-lines';

const meta: Meta<typeof CardGroup> = {
  component: CardGroup,
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<typeof CardGroup>;

const DARK = { theme: 'dark' };
const PHONE = { viewport: { value: 'mobile1', isRotated: false } };

export const Transport: Story = {
  args: {
    title: 'Transports',
    tone: 'transport',
    children: [
      <FactCard
        key="stop"
        icon={BusFront}
        tone="transport"
        label="Arrêt"
        value="230 m"
        detail="Mapad"
      >
        <TransitLines lines={[{ mode: 'bus', name: '72' }]} />
      </FactCard>,
      <FactCard
        key="station"
        icon={TrainFrontTunnel}
        tone="transport"
        label="Station de métro ou de tram"
        value="1,9 km"
        detail="Argoulets"
        secondary
      >
        <TransitLines lines={[{ mode: 'metro', name: 'A' }]} />
      </FactCard>,
      <FactCard
        key="train"
        icon={TrainFront}
        tone="transport"
        label="Gare"
        value="Aucune gare à moins de 5 km"
      />,
    ],
  },
};

export const Risks: Story = {
  args: {
    children: [
      <FactCard
        key="clay"
        icon={TriangleAlert}
        tone="warning"
        label="Argiles, à l’adresse"
        value="Exposition forte"
      />,
      <FactCard
        key="seismic"
        icon={Activity}
        label="Sismicité de la commune"
        value="Zone 1 – très faible"
      />,
      <FactCard
        key="radon"
        icon={Radiation}
        label="Potentiel radon de la commune"
        value="1 – faible"
      />,
    ],
  },
};

export const TransportInDark: Story = { ...Transport, globals: DARK };
export const RisksInDark: Story = { ...Risks, globals: DARK };
export const TransportOnAPhone: Story = { ...Transport, globals: PHONE };
export const RisksOnAPhone: Story = { ...Risks, globals: PHONE };
