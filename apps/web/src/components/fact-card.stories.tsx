import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import {
  BusFront,
  CalendarDays,
  GraduationCap,
  Ruler,
  TriangleAlert,
} from 'lucide-react';
import { FactCard } from './fact-card';
import { TransitLines } from './transit-lines';

const meta: Meta<typeof FactCard> = { component: FactCard };

export default meta;

type Story = StoryObj<typeof FactCard>;

const DARK = { theme: 'dark' };
const PHONE = { viewport: { value: 'mobile1', isRotated: false } };

export const WithDetail: Story = {
  args: {
    icon: CalendarDays,
    tone: 'energy',
    label: 'Date du DPE',
    value: 'DPE du 18/04/2023',
    detail: '2 autres DPE publiés à cette adresse',
  },
};
export const WithoutDetail: Story = {
  args: {
    icon: Ruler,
    tone: 'energy',
    label: 'Surface habitable',
    value: '79 m²',
  },
};
export const NearbyStop: Story = {
  args: {
    icon: BusFront,
    tone: 'transport',
    label: 'Arrêt',
    value: '230 m',
    detail: 'Mapad',
    children: <TransitLines lines={[{ mode: 'bus', name: '72' }]} />,
  },
};
export const DistantPlace: Story = {
  args: {
    icon: GraduationCap,
    tone: 'education',
    label: 'Lycée',
    value: '1,5 km',
    detail: 'Lycée professionnel Stéphane Hessel (public)',
    secondary: true,
  },
};
export const NoPlaceWithinReach: Story = {
  args: {
    icon: GraduationCap,
    tone: 'education',
    label: 'Lycée',
    value: 'Aucun lycée à moins de 5 km',
  },
};
export const Alert: Story = {
  args: {
    icon: TriangleAlert,
    tone: 'warning',
    label: 'Argiles, à l’adresse',
    value: 'Exposition forte',
    detail:
      'Un sol argileux gonfle quand il est humide et se rétracte quand il sèche, ce qui peut fissurer les maisons.',
  },
};
export const InDark: Story = { ...NearbyStop, globals: DARK };
export const AlertInDark: Story = { ...Alert, globals: DARK };
export const OnAPhone: Story = { ...WithDetail, globals: PHONE };
