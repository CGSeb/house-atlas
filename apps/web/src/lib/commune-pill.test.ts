import { afterEach, describe, expect, it } from 'vitest';
import { restoreCanvas, stubCanvas } from '../../test/canvas-fake';
import { pillImage, pillOfImageId } from './commune-pill';

const FAMILY = '"Times New Roman"';

function luminance(hex: string): number {
  const [red = 0, green = 0, blue = 0] = [1, 3, 5].map((start) => {
    const channel = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.03928
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrast(first: string, second: string): number {
  const [light = 0, dark = 0] = [luminance(first), luminance(second)].sort(
    (a, b) => b - a,
  );
  return (light + 0.05) / (dark + 0.05);
}

describe('the pill of a commune label', () => {
  afterEach(restoreCanvas);

  it('reads the commune and its selection from the image name', () => {
    expect(pillOfImageId('commune-pill:1:Saint-Orens')).toEqual({
      name: 'Saint-Orens',
      selected: true,
    });
    expect(pillOfImageId('commune-pill:0:Balma')).toEqual({
      name: 'Balma',
      selected: false,
    });
    expect(pillOfImageId('village-15')).toBeNull();
  });

  it('draws the pill light blue, bordered and written in navy', () => {
    const drawn = stubCanvas();
    expect(pillImage({ name: 'Balma', selected: false })).toEqual({
      data: { width: 56, height: 24 },
      pixelRatio: 1,
    });
    expect(drawn).toEqual([
      { fill: '#dbeafe' },
      { stroke: '#1e3a8a', width: 1.5 },
      { text: 'Balma', color: '#1e3a8a', font: `600 13px ${FAMILY}` },
    ]);
  });

  it('fills the pill of the selected commune with a ring and extra-bold text', () => {
    const drawn = stubCanvas();
    pillImage({ name: 'Balma', selected: true });
    expect(drawn).toEqual([
      { fill: '#1e3a8a' },
      { stroke: '#1e3a8a', width: 1.5 },
      { stroke: '#dbeafe', width: 2 },
      { text: 'Balma', color: '#dbeafe', font: `800 13px ${FAMILY}` },
    ]);
  });

  it.each([false, true])(
    'draws the same colors in a dark theme (selected: %s)',
    (selected) => {
      const light = stubCanvas();
      pillImage({ name: 'Balma', selected });
      const lightDrawing = structuredClone(light);
      document.documentElement.style.setProperty('--surface-raised', '#18191b');
      const dark = stubCanvas();
      pillImage({ name: 'Balma', selected });
      document.documentElement.style.removeProperty('--surface-raised');
      expect(dark).toEqual(lightDrawing);
    },
  );

  it.each([false, true])(
    'keeps the name readable on its pill (selected: %s)',
    (selected) => {
      const drawn = stubCanvas();
      pillImage({ name: 'Balma', selected });
      const fill = drawn.find((step) => 'fill' in step)?.fill;
      const text = drawn.find((step) => 'text' in step)?.color;
      expect(contrast(String(fill), String(text))).toBeGreaterThanOrEqual(4.5);
    },
  );

  it('draws nothing without a canvas', () => {
    expect(pillImage({ name: 'Balma', selected: false })).toBeNull();
  });
});
