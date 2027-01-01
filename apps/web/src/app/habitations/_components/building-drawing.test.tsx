import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { boxesFit } from '@/lib/drawing-legends';
import { FRAME_WIDTH } from '@/lib/cross-section';
import { details } from '../../../../test/permit-reading';
import { BuildingDrawing, buildingDrawing } from './building-drawing';

afterEach(cleanup);

it.each(['house', 'building'] as const)(
  'separates the six pastilles at the wide frame for every %s height',
  (kind) => {
    for (const levelCount of [null, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) {
      const { items } = buildingDrawing({
        kind,
        permits: [],
        parcelCount: 1,
        details: { ...details, levelCount },
      });
      const boxes = items.flatMap(({ point }) =>
        point === undefined
          ? []
          : [
              {
                left: point.x * FRAME_WIDTH.wide - 14,
                right: point.x * FRAME_WIDTH.wide + 14,
                top: point.y - 14,
                bottom: point.y + 14,
              },
            ],
      );
      expect(boxesFit(boxes, 0, FRAME_WIDTH.wide)).toBe(true);
    }
  },
);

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
