import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import {
  Activity,
  Baby,
  BrickWall,
  Building2,
  BusFront,
  CalendarDays,
  Clock,
  Croissant,
  GraduationCap,
  House,
  KeyRound,
  Pill,
  Radiation,
  Ruler,
  Siren,
  Stethoscope,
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

export const Diagnosis: Story = {
  args: {
    title: 'Le diagnostic',
    tone: 'energy',
    children: [
      <FactCard
        key="date"
        icon={CalendarDays}
        tone="energy"
        label="Date du DPE"
        value="DPE du 18/04/2023"
      />,
      <FactCard
        key="type"
        icon={House}
        tone="energy"
        label="Type de logement"
        value="Maison"
      />,
      <FactCard
        key="area"
        icon={Ruler}
        tone="energy"
        label="Surface habitable"
        value="79 m²"
      />,
      <FactCard
        key="year"
        icon={Clock}
        tone="energy"
        label="Année de construction"
        value="2000"
        detail="Indiquée par le DPE"
      />,
    ],
  },
};

export const Building: Story = {
  args: {
    title: 'Construction',
    tone: 'building',
    children: [
      <FactCard
        key="year"
        icon={Clock}
        tone="building"
        label="Année de construction"
        value="2000"
        detail="Selon les fichiers fonciers"
      />,
      <FactCard
        key="walls"
        icon={BrickWall}
        tone="building"
        label="Murs"
        value="aggloméré (parpaings) et béton"
      />,
      <FactCard
        key="height"
        icon={Ruler}
        tone="building"
        label="Hauteur"
        value="Hauteur non renseignée"
      />,
    ],
  },
};

export const Condominium: Story = {
  args: {
    tone: 'building',
    children: [
      <FactCard
        key="name"
        icon={Building2}
        tone="building"
        label="Nom"
        value="BOTANICA"
        detail="Numéro d’immatriculation AA2582104"
      />,
      <FactCard
        key="lots"
        icon={KeyRound}
        tone="building"
        label="Lots"
        value="44 lots, dont 18 d’habitation et 26 de stationnement"
      />,
    ],
  },
};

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

export const Education: Story = {
  args: {
    title: 'Éducation',
    tone: 'education',
    children: [
      <FactCard
        key="nursery"
        icon={Baby}
        tone="education"
        label="Crèche"
        value="620 m"
        detail="2 à moins de 1 km"
      />,
      <FactCard
        key="high"
        icon={GraduationCap}
        tone="education"
        label="Lycée"
        value="1,5 km"
        detail="Lycée professionnel Stéphane Hessel (public)"
        secondary
      />,
    ],
  },
};

export const Health: Story = {
  args: {
    title: 'Santé',
    tone: 'health',
    children: [
      <FactCard
        key="doctor"
        icon={Stethoscope}
        tone="health"
        label="Médecin généraliste"
        value="240 m"
        detail="15 à moins de 1 km"
      />,
      <FactCard
        key="pharmacy"
        icon={Pill}
        tone="health"
        label="Pharmacie"
        value="520 m"
      />,
      <FactCard
        key="emergency"
        icon={Siren}
        tone="health"
        label="Service d’urgences"
        value="Aucun service d’urgences à moins de 5 km"
      />,
    ],
  },
};

export const Shops: Story = {
  args: {
    title: 'Commerces et services',
    tone: 'shops',
    children: [
      <FactCard
        key="bakery"
        icon={Croissant}
        tone="shops"
        label="Boulangerie"
        value="490 m"
        detail="6 à moins de 1 km"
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

export const DiagnosisInDark: Story = { ...Diagnosis, globals: DARK };
export const BuildingInDark: Story = { ...Building, globals: DARK };
export const TransportInDark: Story = { ...Transport, globals: DARK };
export const EducationInDark: Story = { ...Education, globals: DARK };
export const HealthInDark: Story = { ...Health, globals: DARK };
export const ShopsInDark: Story = { ...Shops, globals: DARK };
export const RisksInDark: Story = { ...Risks, globals: DARK };
export const DiagnosisOnAPhone: Story = { ...Diagnosis, globals: PHONE };
export const TransportOnAPhone: Story = { ...Transport, globals: PHONE };
export const RisksOnAPhone: Story = { ...Risks, globals: PHONE };
