import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { AddressSearchResults } from './address-search-results';

const suggestions = [
  {
    id: '31044_0329_00012',
    label: '12 Rue Floréal, 31130 Balma',
    rnbId: '1K3ZEF251TEQ',
    longitude: 1.5,
    latitude: 43.6,
  },
  {
    id: '31044_0092_00012',
    label: "12 Passage d'Aufrery, 31130 Balma",
    rnbId: null,
    longitude: 1.49,
    latitude: 43.61,
  },
];

const meta: Meta<typeof AddressSearchResults> = {
  component: AddressSearchResults,
  args: {
    onSelect: () => undefined,
    onSuggestionKeyDown: () => undefined,
  },
  decorators: [
    (Story) => (
      <div className="w-96">
        <Story />
      </div>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof AddressSearchResults>;

export const Suggestions: Story = {
  args: { state: { status: 'ready', suggestions } },
};

export const Loading: Story = { args: { state: { status: 'loading' } } };

export const NoResult: Story = {
  args: { state: { status: 'ready', suggestions: [] } },
};

export const Unavailable: Story = { args: { state: { status: 'error' } } };
