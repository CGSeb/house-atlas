import { act, cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fake, resetFake } from '../../../test/maplibre-fake';
import { stubIntersectionObserver } from '../../../test/intersection-fake';
import { ZoneBaseMap } from './zone-base-map';

vi.mock('maplibre-gl', () => import('../../../test/maplibre-fake'));

const PATH = '0 0 100 100';
const OTHER_PATH = '200 200 300 300';

function waitForMap(count = 1): Promise<void> {
  return vi.waitFor(() => {
    expect(fake.options).toHaveLength(count);
  });
}

describe('ZoneBaseMap', () => {
  afterEach(() => {
    cleanup();
    resetFake();
    vi.unstubAllGlobals();
  });

  it('starts the basemap right away when the browser cannot detect visibility', async () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    render(<ZoneBaseMap path={PATH} />);
    await waitForMap();

    expect(fake.options).toHaveLength(1);
  });

  it('loads nothing while the map never becomes visible', async () => {
    stubIntersectionObserver();
    render(<ZoneBaseMap path={PATH} />);
    await act(async () => {});

    expect(fake.attempts).toBe(0);
    expect(fake.options).toEqual([]);
  });

  it('restarts the basemap on the new zone when the path changes, releasing the old map', async () => {
    const spy = stubIntersectionObserver();
    const { rerender } = render(<ZoneBaseMap path={PATH} />);
    spy.intersect();
    await waitForMap();

    rerender(<ZoneBaseMap path={OTHER_PATH} />);
    spy.intersect();
    await waitForMap(2);

    expect(fake.options).toHaveLength(2);
    expect(fake.removed).toBe(1);
  });

  it('ignores the pending import when the page is left, and retries on the next visit', async () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    const view = render(<ZoneBaseMap path={PATH} />);
    view.unmount();
    await act(async () => {});

    expect(fake.attempts).toBe(0);
    expect(fake.options).toEqual([]);

    render(<ZoneBaseMap path={PATH} />);
    await waitForMap();

    expect(fake.options).toHaveLength(1);
  });
});
