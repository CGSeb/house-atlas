import { vi } from 'vitest';

export interface IntersectionSpy {
  observed: Element[];
  disconnects: () => number;
  intersect: () => void;
}

const observerArgument: IntersectionObserver = {
  root: null,
  rootMargin: '',
  thresholds: [],
  scrollMargin: '',
  observe: () => {},
  unobserve: () => {},
  disconnect: () => {},
  takeRecords: () => [],
};

export function stubIntersectionObserver(): IntersectionSpy {
  const observed: Element[] = [];
  let disconnects = 0;
  let callback: ((entries: IntersectionObserverEntry[]) => void) | null = null;
  let armed = false;

  class Spy implements IntersectionObserver {
    readonly root: Element | Document | null = null;
    readonly rootMargin = '';
    readonly thresholds: readonly number[] = [];
    readonly scrollMargin = '';
    constructor(observerCallback: IntersectionObserverCallback) {
      callback = (entries) => {
        observerCallback(entries, observerArgument);
      };
      armed = true;
    }
    observe(target: Element): void {
      observed.push(target);
      armed = true;
    }
    unobserve(): void {}
    disconnect(): void {
      disconnects += 1;
      armed = false;
    }
    takeRecords(): IntersectionObserverEntry[] {
      return [];
    }
  }

  vi.stubGlobal('IntersectionObserver', Spy);

  return {
    observed,
    disconnects: () => disconnects,
    intersect: () => {
      if (!armed) return;
      callback?.(
        observed.map((target) => ({
          boundingClientRect: new DOMRect(),
          intersectionRatio: 1,
          intersectionRect: new DOMRect(),
          isIntersecting: true,
          rootBounds: null,
          target,
          time: 0,
        })),
      );
    },
  };
}
