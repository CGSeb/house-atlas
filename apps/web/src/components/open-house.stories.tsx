import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { FRAME_WIDTH } from '@/lib/cross-section';
import { CrossSectionScenery } from './cross-section-scenery';
import { OpenHouse } from './open-house';

const meta: Meta<typeof OpenHouse> = {
  component: OpenHouse,
  parameters: { layout: 'fullscreen' },
  render: (args) => {
    const wide = args.scale === undefined;
    return (
      <figure>
        <CrossSectionScenery
          width={wide ? FRAME_WIDTH.wide : FRAME_WIDTH.phone}
          height={wide ? 460 : 300}
          ground={args.y - 7}
        >
          <OpenHouse {...args} />
        </CrossSectionScenery>
        <figcaption className="p-4">
          La maison ouverte : son toit, ses murs en coupe et ses deux niveaux.
        </figcaption>
      </figure>
    );
  },
};

export default meta;

type Story = StoryObj<typeof OpenHouse>;

const WIDE = { viewport: { value: 'wide', isRotated: false } };
const PHONE = { viewport: { value: 'phone', isRotated: false } };

export const Wide: Story = { globals: WIDE, args: { x: 600, y: 367 } };

export const Phone: Story = {
  globals: PHONE,
  args: { x: 195, y: 227, scale: 0.55 },
};

export const WithoutFurnitureWide: Story = {
  globals: WIDE,
  args: { x: 600, y: 367, furniture: false },
};

export const WithoutFurniturePhone: Story = {
  globals: PHONE,
  args: { x: 195, y: 227, scale: 0.55, furniture: false },
};
