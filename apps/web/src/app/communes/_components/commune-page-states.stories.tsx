import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { SheetUnavailable } from '@/components/sheet-page';
import CommuneNotFound from '../[code]/not-found';
import { CommuneLoading } from './commune-loading';

const meta: Meta = {
  title: 'app/communes/CommunePageStates',
  parameters: { layout: 'fullscreen' },
};

export default meta;

type Story = StoryObj;

const PHONE = { viewport: { value: 'mobile1', isRotated: false } };

const notFound = () => <CommuneNotFound />;
const unavailable = () => <SheetUnavailable subject="cette commune" />;

export const NotFound: Story = { render: notFound };
export const NotFoundOnAPhone: Story = { render: notFound, globals: PHONE };
export const Unavailable: Story = { render: unavailable };
export const UnavailableOnAPhone: Story = {
  render: unavailable,
  globals: PHONE,
};
export const Loading: Story = { render: () => <CommuneLoading /> };
export const LoadingOnAPhone: Story = {
  render: () => <CommuneLoading />,
  globals: PHONE,
};
