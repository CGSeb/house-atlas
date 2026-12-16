import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { MapPanel, PanelBody, PanelHeader } from './map-panel';

const meta: Meta<typeof MapPanel> = {
  component: MapPanel,
  args: {
    selectionKey: null,
    children: (
      <>
        <PanelHeader eyebrow="Vous regardez" title="Centre Ancien">
          <p className="text-sm text-muted">Balma · quartier IRIS</p>
        </PanelHeader>
        <PanelBody>
          <p>Cliquez un bâtiment pour voir son étiquette énergie.</p>
        </PanelBody>
      </>
    ),
  },
  decorators: [
    (Story) => (
      <div className="flex h-96">
        <div className="flex-1 bg-surface-sunken" />
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof MapPanel>;

export const Panel: Story = {};

export const WithClose: Story = {
  args: {
    selectionKey: 'building:1K3ZEF251TEQ',
    children: (
      <PanelHeader
        eyebrow="Bâtiment"
        title="14 Rue Floréal, 31130 Balma"
        onClose={() => undefined}
      />
    ),
  },
};
