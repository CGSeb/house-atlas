import { describe, expect, it } from 'vitest';
import { type MapCamera, cameraOf, screenProjector } from '@/lib/map-camera';

const camera: MapCamera = {
  bearing: 0,
  fov: 0.6435011087932844,
  height: 600,
  latitude: 43.6,
  longitude: 1.5,
  pitch: 0,
  width: 800,
  zoom: 16,
};

function projectorOf(overrides: Partial<MapCamera> = {}) {
  return screenProjector({ ...camera, ...overrides });
}

describe('screenProjector', () => {
  it('puts the map centre at the centre of the screen', () => {
    const point = projectorOf()(camera.longitude, camera.latitude, 0);
    expect(point.x).toBeCloseTo(400, 6);
    expect(point.y).toBeCloseTo(300, 6);
  });

  it('doubles the distance to a point when the zoom doubles', () => {
    const near = projectorOf()(1.6, camera.latitude, 0);
    const far = projectorOf({ zoom: 17 })(1.6, camera.latitude, 0);
    expect(far.x - 400).toBeCloseTo(2 * (near.x - 400), 6);
  });

  it('lifts an altitude above the ground once the map is pitched', () => {
    const flat = projectorOf()(camera.longitude, camera.latitude, 0);
    const pitched = projectorOf({ pitch: 60 });
    const ground = pitched(camera.longitude, camera.latitude, 0);
    const roof = pitched(camera.longitude, camera.latitude, 10);
    expect(roof.y).toBeLessThan(ground.y);
    expect(flat.y).toBeCloseTo(ground.y, 6);
  });

  it('turns east into west when the bearing turns half way', () => {
    const north = projectorOf()(1.6, camera.latitude, 0);
    const turned = projectorOf({ bearing: 180 })(1.6, camera.latitude, 0);
    expect(north.x).toBeGreaterThan(400);
    expect(turned.x).toBeLessThan(400);
  });

  it('reads the camera from the public state of a map', () => {
    const container = document.createElement('div');
    Object.defineProperty(container, 'clientWidth', { value: 800 });
    Object.defineProperty(container, 'clientHeight', { value: 600 });
    const map = {
      getBearing: () => 0,
      getCenter: () => ({ lat: 43.6, lng: 1.5 }),
      getContainer: () => container,
      getPitch: () => 0,
      getVerticalFieldOfView: () => 36.86989764584402,
      getZoom: () => 16,
    };
    expect(cameraOf(map)).toEqual(camera);
  });
});
