import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import CommunesLayout from './communes/layout';
import HabitationsLayout from './habitations/layout';
import QuartiersLayout from './quartiers/layout';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn<(href: string) => void>() }),
}));

const params = Promise.resolve({});

describe.each([
  ['commune', CommunesLayout],
  ['neighbourhood', QuartiersLayout],
] as const)('the layout of the %s pages', (_, Layout) => {
  afterEach(cleanup);

  it('puts the page between the site header and the site footer, whatever state the page shows', () => {
    render(
      <Layout params={params}>
        <main>Commune introuvable</main>
      </Layout>,
    );

    const header = screen.getByRole('banner');
    const main = screen.getByRole('main');
    const footer = screen.getByRole('contentinfo');
    expect(
      header.compareDocumentPosition(main) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      main.compareDocumentPosition(footer) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      within(footer)
        .getByRole('link', { name: 'Sources des données' })
        .hasAttribute('aria-current'),
    ).toBe(false);
  });
});

it('leaves the dwelling header to the page and keeps its footer', () => {
  render(
    <HabitationsLayout params={params}>
      <main>Fiche</main>
    </HabitationsLayout>,
  );
  expect(screen.queryByRole('banner')).toBeNull();
  const footer = screen.getByRole('contentinfo');
  expect(
    screen.getByRole('main').compareDocumentPosition(footer) &
      Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy();
  expect(
    within(footer)
      .getByRole('link', { name: 'Sources des données' })
      .hasAttribute('aria-current'),
  ).toBe(false);
  cleanup();
});
