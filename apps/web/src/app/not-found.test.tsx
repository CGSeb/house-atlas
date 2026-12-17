import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import NotFound from './not-found';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn<(href: string) => void>() }),
}));

describe('the page of an unknown address of the site', () => {
  afterEach(cleanup);

  it('says the page does not exist, under the site header, and leads home or to the map', () => {
    render(<NotFound />);

    const header = screen.getByRole('banner');
    expect(
      within(header).getByRole('link', { name: 'House Atlas' }),
    ).toBeDefined();
    const main = screen.getByRole('main');
    expect(
      header.compareDocumentPosition(main) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      within(main).getByRole('heading', { level: 1, name: 'Page introuvable' }),
    ).toBeDefined();
    expect(
      within(main).getByText("Cette page n'existe pas ou a été déplacée."),
    ).toBeDefined();
    expect(
      within(main)
        .getAllByRole('link')
        .map((link) => [link.textContent, link.getAttribute('href')]),
    ).toEqual([
      ["Revenir à l'accueil", '/'],
      ['Ouvrir la carte', '/carte'],
    ]);
  });

  it('does not mark Carte as the current page', () => {
    render(<NotFound />);

    expect(
      screen.getByRole('link', { name: 'Carte' }).hasAttribute('aria-current'),
    ).toBe(false);
  });

  it('ends with the site footer, its sources link not marked as the current page', () => {
    render(<NotFound />);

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
  });
});
