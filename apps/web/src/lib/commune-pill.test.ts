import { afterEach, describe, expect, it } from 'vitest';
import { restoreCanvas, stubCanvas } from '../../test/canvas-fake';
import { pillImage, pillOfImageId } from './commune-pill';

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

  it('draws a pill on the raised surface, bordered and written in the outline color', () => {
    const drawn = stubCanvas();
    expect(pillImage({ name: 'Balma', selected: false })).toEqual({
      data: { width: 56, height: 24 },
      pixelRatio: 1,
    });
    expect(drawn).toEqual([
      { fill: '#ffffff' },
      { stroke: '#1d4ed8' },
      { text: 'Balma', color: '#1d4ed8' },
    ]);
  });

  it('fills the pill of the selected commune', () => {
    const drawn = stubCanvas();
    pillImage({ name: 'Balma', selected: true });
    expect(drawn).toEqual([
      { fill: '#1d4ed8' },
      { stroke: '#1d4ed8' },
      { text: 'Balma', color: '#ffffff' },
    ]);
  });

  it('draws nothing without a canvas', () => {
    expect(pillImage({ name: 'Balma', selected: false })).toBeNull();
  });
});
