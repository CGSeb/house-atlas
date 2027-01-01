import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { SiteFooter } from './site-footer';

const sourcesLink = () =>
  within(screen.getByRole('contentinfo')).getByRole('link', {
    name: 'Sources des données',
  });

describe('the site footer', () => {
  afterEach(cleanup);

  it('names the site, links to the sources, then says no individual sale is shown, in that order', () => {
    render(<SiteFooter />);

    const footer = screen.getByRole('contentinfo');
    expect(footer.textContent).toBe(
      'House Atlas · Sources des données · Le site ne montre aucune vente individuelle.',
    );
    expect(within(footer).getAllByRole('link')).toEqual([sourcesLink()]);
    expect(sourcesLink().getAttribute('href')).toBe('/sources');
    expect(sourcesLink().hasAttribute('target')).toBe(false);
  });

  it('does not mark the sources link as the current page elsewhere than on the sources page', () => {
    render(<SiteFooter />);

    expect(sourcesLink().hasAttribute('aria-current')).toBe(false);
    expect(sourcesLink().className).toMatch(/^text-foreground underline /);
  });

  it('marks the sources link as the current page on the sources page', () => {
    render(<SiteFooter onSources />);

    expect(sourcesLink().getAttribute('aria-current')).toBe('page');
  });
});
