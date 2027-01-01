import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LegacyMapRedirect } from './legacy-map-redirect';

describe('LegacyMapRedirect', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    window.history.replaceState(null, '', '/');
  });

  it('sends an old link to the map to /carte with the same parameters', () => {
    const replace = vi
      .spyOn(window.location, 'replace')
      .mockImplementation(() => undefined);
    window.history.replaceState(
      null,
      '',
      '/?quartier=310440103#13/43.6123/1.4948',
    );

    render(<LegacyMapRedirect />);

    expect(replace).toHaveBeenCalledWith(
      '/carte?quartier=310440103#13/43.6123/1.4948',
    );
  });

  it('leaves the home page alone', () => {
    const replace = vi
      .spyOn(window.location, 'replace')
      .mockImplementation(() => undefined);

    render(<LegacyMapRedirect />);

    expect(replace).not.toHaveBeenCalled();
  });
});
