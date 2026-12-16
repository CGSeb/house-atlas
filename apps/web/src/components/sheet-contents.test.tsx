import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SheetContents } from './sheet-contents';

const ENTRIES = [
  { id: 'energie', label: 'Énergie' },
  { id: 'batiment', label: 'Bâtiment' },
  { id: 'risques', label: 'Risques' },
];

interface Change {
  target: Element;
  isIntersecting: boolean;
}

class FakeEntry {
  boundingClientRect = new DOMRect();
  intersectionRatio = 0;
  intersectionRect = new DOMRect();
  rootBounds = null;
  time = 0;
  target: Element;
  isIntersecting: boolean;
  constructor({ target, isIntersecting }: Change) {
    this.target = target;
    this.isIntersecting = isIntersecting;
  }
}

let report: (changes: Change[]) => void = () => undefined;
const observed: Element[] = [];
const disconnect = vi.fn<() => void>();

class FakeObserver {
  constructor(callback: (changes: IntersectionObserverEntry[]) => void) {
    report = (changes) => {
      callback(changes.map((change) => new FakeEntry(change)));
    };
  }
  observe(element: Element): void {
    observed.push(element);
  }
  disconnect(): void {
    disconnect();
  }
}

function Sheet() {
  return (
    <>
      <SheetContents entries={ENTRIES} />
      {ENTRIES.map(({ id, label }) => (
        <section key={id} id={id}>
          {label}
        </section>
      ))}
    </>
  );
}

const current = () =>
  screen
    .getAllByRole('link')
    .filter((link) => link.getAttribute('aria-current') === 'true')
    .map(({ textContent }) => textContent);

const section = (id: string): Element => {
  const element = document.getElementById(id);
  if (element === null) throw new Error(`no section ${id}`);
  return element;
};

describe('SheetContents', () => {
  beforeEach(() => {
    vi.stubGlobal('IntersectionObserver', FakeObserver);
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    observed.length = 0;
    disconnect.mockClear();
  });

  it('links to each block of the sheet', () => {
    render(<Sheet />);

    expect(
      screen.getAllByRole('link').map((link) => link.getAttribute('href')),
    ).toEqual(['#energie', '#batiment', '#risques']);
    expect(observed.map(({ id }) => id)).toEqual([
      'energie',
      'batiment',
      'risques',
    ]);
  });

  it('marks the block being read', () => {
    render(<Sheet />);
    expect(current()).toEqual(['Énergie']);

    act(() => {
      report([
        { target: section('energie'), isIntersecting: false },
        { target: section('risques'), isIntersecting: true },
      ]);
    });
    expect(current()).toEqual(['Risques']);

    act(() => {
      report([{ target: section('risques'), isIntersecting: false }]);
    });
    expect(current()).toEqual(['Risques']);
  });

  it('stops watching the blocks when it leaves the page', () => {
    const { unmount } = render(<Sheet />);

    unmount();

    expect(disconnect).toHaveBeenCalledOnce();
  });
});
