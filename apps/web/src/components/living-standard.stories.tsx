import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { LivingStandard } from './living-standard';

const WIDE = { viewport: { value: 'wide', isRotated: false } };
const PHONE = { viewport: { value: 'phone', isRotated: false } };

const meta: Meta<typeof LivingStandard> = {
  component: LivingStandard,
  args: {
    livingStandard: {
      median: 25980,
      middleHalf: { from: 19500, to: 33070 },
      communeMedian: 28580,
      franceMedian: 23080,
    },
    commune: { communeName: 'Balma', communeCode: '31044' },
  },
  parameters: { layout: 'fullscreen' },
};

export default meta;

type Story = StoryObj<typeof LivingStandard>;

export const QuartierOfASplitCommuneWide: Story = { globals: WIDE };

export const QuartierOfASplitCommunePhone: Story = { globals: PHONE };

export const MedianWithoutMiddleHalfWide: Story = {
  args: {
    livingStandard: {
      median: 36660,
      middleHalf: null,
      franceMedian: 23080,
    },
    commune: undefined,
  },
  globals: WIDE,
};

export const MedianWithoutMiddleHalfPhone: Story = {
  args: {
    livingStandard: {
      median: 36660,
      middleHalf: null,
      franceMedian: 23080,
    },
    commune: undefined,
  },
  globals: PHONE,
};

export const NotPublishedWithCommuneMedianWide: Story = {
  args: {
    livingStandard: {
      median: null,
      middleHalf: null,
      communeMedian: 28580,
      franceMedian: 23080,
    },
  },
  globals: WIDE,
};

export const NotPublishedWithCommuneMedianPhone: Story = {
  args: {
    livingStandard: {
      median: null,
      middleHalf: null,
      communeMedian: 28580,
      franceMedian: 23080,
    },
  },
  globals: PHONE,
};

export const NotPublishedWithoutCommuneMedianWide: Story = {
  args: {
    livingStandard: {
      median: null,
      middleHalf: null,
      franceMedian: 23080,
    },
    commune: undefined,
  },
  globals: WIDE,
};

export const NotPublishedWithoutCommuneMedianPhone: Story = {
  args: {
    livingStandard: {
      median: null,
      middleHalf: null,
      franceMedian: 23080,
    },
    commune: undefined,
  },
  globals: PHONE,
};

export const CommunePageWide: Story = {
  args: {
    livingStandard: {
      median: 28580,
      middleHalf: { from: 20260, to: 38470 },
      franceMedian: 23080,
    },
    commune: undefined,
  },
  globals: WIDE,
};

export const CommunePagePhone: Story = {
  args: {
    livingStandard: {
      median: 28580,
      middleHalf: { from: 20260, to: 38470 },
      franceMedian: 23080,
    },
    commune: undefined,
  },
  globals: PHONE,
};

export const CommunePageNotPublishedWide: Story = {
  args: {
    livingStandard: {
      median: null,
      middleHalf: null,
      franceMedian: 23080,
    },
    commune: undefined,
  },
  globals: WIDE,
};

export const CommunePageNotPublishedPhone: Story = {
  args: {
    livingStandard: {
      median: null,
      middleHalf: null,
      franceMedian: 23080,
    },
    commune: undefined,
  },
  globals: PHONE,
};

export const MissingCommuneNameWide: Story = {
  args: { commune: { communeName: null, communeCode: '31044' } },
  globals: WIDE,
};

export const MissingCommuneNamePhone: Story = {
  args: { commune: { communeName: null, communeCode: '31044' } },
  globals: PHONE,
};
