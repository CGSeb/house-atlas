import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { NeighbourhoodTerrain } from './neighbourhood-terrain';

const LE_CHATEAU =
  'M 167435 -5405490 L 167088 -5405611 166681 -5405810 166588 -5405830 166328 -5405813 166261 -5405983 166261 -5406126 166163 -5406496 166195 -5406523 166375 -5407128 166106 -5407121 165890 -5407283 166228 -5407414 166445 -5407561 166589 -5407580 166775 -5407424 167039 -5407066 167459 -5406735 167592 -5406948 167664 -5406995 168336 -5406990 168194 -5406753 168064 -5406474 168059 -5406418 168117 -5406370 167976 -5406165 167908 -5405908 167758 -5405752 167506 -5405569 Z';

const NARROW = 'M 0 0 L 4000 -300 4100 -150 100 200 Z';

const meta: Meta<typeof NeighbourhoodTerrain> = {
  component: NeighbourhoodTerrain,
  parameters: { layout: 'fullscreen' },
  render: (args) => (
    <figure className="bg-sky">
      <div className="grid min-[720px]:grid-cols-2">
        <NeighbourhoodTerrain {...args} />
      </div>
      <figcaption className="bg-surface-raised p-4">
        Le terrain du quartier, vu de biais, avec ses maisons et son immeuble.
      </figcaption>
    </figure>
  ),
};

export default meta;

type Story = StoryObj<typeof NeighbourhoodTerrain>;

const WIDE = { viewport: { value: 'wide', isRotated: false } };
const PHONE = { viewport: { value: 'phone', isRotated: false } };

export const LeChateauWide: Story = {
  globals: WIDE,
  args: { path: LE_CHATEAU },
};

export const LeChateauPhone: Story = {
  globals: PHONE,
  args: { path: LE_CHATEAU },
};

export const NarrowWide: Story = { globals: WIDE, args: { path: NARROW } };

export const NarrowPhone: Story = { globals: PHONE, args: { path: NARROW } };

export const WithoutOutlineWide: Story = {
  globals: WIDE,
  args: { path: null },
};

export const WithoutOutlinePhone: Story = {
  globals: PHONE,
  args: { path: null },
};
