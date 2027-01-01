import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { RenovationSubsoil } from './renovation-subsoil';

const meta: Meta<typeof RenovationSubsoil> = {
  component: RenovationSubsoil,
  render: (args) => (
    <figure>
      <RenovationSubsoil {...args} />
      <figcaption className="p-4">
        Coupe du sous-sol sous{' '}
        {args.building === 'house' ? 'une maison' : 'un immeuble'} avec capteurs
        solaires, sonde, puits, réseau de chaleur et panneau.
      </figcaption>
    </figure>
  ),
  parameters: { layout: 'fullscreen' },
};
export default meta;
type Story = StoryObj<typeof RenovationSubsoil>;

function story(
  phone: boolean,
  building: 'house' | 'building',
  pipeDashed: boolean,
  signDashed: boolean,
): Story {
  return {
    globals: {
      viewport: { value: phone ? 'phone' : 'wide', isRotated: false },
    },
    args: { phone, building, pipeDashed, signDashed },
  };
}

export const HouseWide = story(false, 'house', false, false);
export const HousePhone = story(true, 'house', false, false);
export const HouseDashedWide = story(false, 'house', true, true);
export const HouseDashedPhone = story(true, 'house', true, true);
export const BuildingWide = story(false, 'building', false, true);
export const BuildingPhone = story(true, 'building', false, true);
export const BuildingDashedPipeWide = story(false, 'building', true, false);
export const BuildingDashedPipePhone = story(true, 'building', true, false);
