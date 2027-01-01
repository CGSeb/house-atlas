import { render } from '@testing-library/react';
import { expect, it } from 'vitest';
import { RenovationSubsoil, renovationPoints } from './renovation-subsoil';

for (const phone of [true, false]) {
  for (const building of ['house', 'building'] as const) {
    it(`draws the five renovation anchors for ${building}, phone=${phone}`, () => {
      const props = { phone, building, pipeDashed: false, signDashed: false };
      const { container, rerender } = render(<RenovationSubsoil {...props} />);
      expect(
        container.querySelector(`[data-drawing="closed-${building}"]`),
      ).toBeTruthy();
      const part = (name: string) =>
        container.querySelectorAll(`[data-part="${name}"]`);
      expect(part('soil')).toHaveLength(3);
      expect(part('collector')).toHaveLength(4);
      expect(part('well')).toHaveLength(2);
      for (const name of ['water', 'probe', 'sign', 'pipe'])
        expect(part(name)).toHaveLength(1);
      const points = renovationPoints(props);
      expect(Object.keys(points).sort()).toEqual([
        'pipe',
        'probe',
        'roof',
        'sign',
        'wells',
      ]);
      expect(points.sign.x).toBeLessThan(points.roof.x);
      expect(points.pipe.x).toBeGreaterThan(points.wells.x);
      expect(points.wells.y).toBeGreaterThan(points.probe.y);
      for (const point of Object.values(points)) {
        expect(point.x).toBeGreaterThan(0);
        expect(point.x).toBeLessThan(1);
        expect(point.y).toBeGreaterThan(0);
        expect(point.y).toBeLessThan(phone ? 400 : 620);
      }
      const original = container.innerHTML;
      for (const pipeDashed of [true, false])
        for (const signDashed of [true, false]) {
          rerender(
            <RenovationSubsoil
              {...props}
              pipeDashed={pipeDashed}
              signDashed={signDashed}
            />,
          );
          expect(part('pipe')[0]?.hasAttribute('stroke-dasharray')).toBe(
            pipeDashed,
          );
          expect(part('sign')[0]?.hasAttribute('stroke-dasharray')).toBe(
            signDashed,
          );
          expect(
            container.innerHTML.replaceAll(/ stroke-dasharray="[^"]+"/g, ''),
          ).toBe(original);
        }
    });
  }
}
