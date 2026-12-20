import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { boxesFit, legendsFit } from '@/lib/drawing-legends';
import { details } from '../../../../test/permit-reading';
import { BuildingDrawing, buildingDrawing } from './building-drawing';

afterEach(cleanup);

it.each([960, 1280, 1600])('fits the longest legends at %i px', (width) => {
  const { items } = buildingDrawing({
    kind: 'building',
    permits: [],
    parcelCount: 1,
    details: {
      ...details,
      wallMaterials: [
        'agglomerate',
        'concrete',
        'wood',
        'brick',
        'millstone',
        'stone',
        'other',
      ],
      roofMaterials: ['slate', 'concrete', 'tile', 'zincAluminium', 'other'],
      levelCount: 123,
      height: 400,
      dwellingCount: 123456,
    },
  });
  expect(legendsFit(items, width)).toBe(true);
});

it.each([
  ['house', 3],
  ['building', 10],
] as const)(
  'caps the %s drawing and explains the actual levels',
  (kind, limit) => {
    const { container } = render(
      <BuildingDrawing
        details={{ ...details, levelCount: 12 }}
        permits={[]}
        parcelCount={1}
        kind={kind}
      />,
    );
    expect(container.querySelectorAll('[data-part="level"]')).toHaveLength(
      limit,
    );
    fireEvent.click(screen.getByRole('button', { name: /Niveaux 12 niveaux/ }));
    expect(
      screen.getByText(
        `Un rez-de-chaussée et 11 étages. Le dessin en montre ${limit}.`,
      ),
    ).toBeDefined();
  },
);

it.each(['house', 'building'] as const)(
  'separates the six phone buttons at 360 px for every %s height',
  (kind) => {
    for (const levelCount of [null, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) {
      const { items } = buildingDrawing({
        kind,
        permits: [],
        parcelCount: 1,
        details: { ...details, levelCount },
      });
      const boxes = items.map(({ phonePoint: { x, y } }) => {
        const center = 180 + (x - 0.5) * 390;
        return {
          left: center - 14,
          right: center + 14,
          top: y - 14,
          bottom: y + 14,
        };
      });
      expect(boxesFit(boxes, 0, 360)).toBe(true);
    }
  },
);
