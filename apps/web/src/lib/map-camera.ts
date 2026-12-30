const EARTH_RADIUS_METERS = 6378137;
const WORLD_TILES = 512;

export interface MapCamera {
  bearing: number;
  fov: number;
  height: number;
  latitude: number;
  longitude: number;
  pitch: number;
  width: number;
  zoom: number;
}

export interface ScreenPoint {
  x: number;
  y: number;
}

interface MapCameraSource {
  getBearing(): number;
  getCenter(): { lat: number; lng: number };
  getContainer(): HTMLElement | null;
  getPitch(): number;
  getVerticalFieldOfView(): number;
  getZoom(): number;
}

type Matrix = [
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
];

function mercatorX(longitude: number): number {
  return (longitude + 180) / 360;
}

function mercatorY(latitude: number): number {
  const radians = (latitude * Math.PI) / 180;
  return (
    (180 - (180 / Math.PI) * Math.log(Math.tan(Math.PI / 4 + radians / 2))) /
    360
  );
}

function perspectiveMatrix(fov: number, aspect: number): Matrix {
  const focal = 1 / Math.tan(fov / 2);
  return [focal / aspect, 0, 0, 0, 0, focal, 0, 0, 0, 0, 0, -1, 0, 0, 0, 0];
}

function at(values: readonly number[], index: number): number {
  return values[index] ?? 0;
}

function scaleColumns(
  matrix: Matrix,
  factors: [number, number, number],
): Matrix {
  const scaled: Matrix = [...matrix];
  for (let column = 0; column < 3; column += 1)
    for (let row = 0; row < 4; row += 1)
      scaled[row + 4 * column] =
        at(matrix, row + 4 * column) * at(factors, column);
  return scaled;
}

function translate(matrix: Matrix, offset: [number, number, number]): Matrix {
  const moved: Matrix = [...matrix];
  for (let row = 0; row < 4; row += 1)
    moved[row + 12] =
      at(matrix, row) * at(offset, 0) +
      at(matrix, row + 4) * at(offset, 1) +
      at(matrix, row + 8) * at(offset, 2) +
      at(matrix, row + 12);
  return moved;
}

function rotateZ(matrix: Matrix, angle: number): Matrix {
  const cosine = Math.cos(angle);
  const sine = Math.sin(angle);
  const rotated: Matrix = [...matrix];
  for (let row = 0; row < 3; row += 1) {
    rotated[row] = at(matrix, row) * cosine + at(matrix, row + 4) * sine;
    rotated[row + 4] = at(matrix, row + 4) * cosine - at(matrix, row) * sine;
  }
  return rotated;
}

function rotateX(matrix: Matrix, angle: number): Matrix {
  const cosine = Math.cos(angle);
  const sine = Math.sin(angle);
  const rotated: Matrix = [...matrix];
  for (let row = 1; row < 3; row += 1) {
    rotated[row + 4] =
      at(matrix, row + 4) * cosine + at(matrix, row + 8) * sine;
    rotated[row + 8] =
      at(matrix, row + 8) * cosine - at(matrix, row + 4) * sine;
  }
  return rotated;
}

export function cameraOf(map: MapCameraSource): MapCamera {
  const center = map.getCenter();
  const container = map.getContainer();
  return {
    bearing: map.getBearing(),
    fov: (map.getVerticalFieldOfView() * Math.PI) / 180,
    height: container?.clientHeight ?? 0,
    latitude: center.lat,
    longitude: center.lng,
    pitch: map.getPitch(),
    width: container?.clientWidth ?? 0,
    zoom: map.getZoom(),
  };
}

export function screenProjector(
  camera: MapCamera,
): (longitude: number, latitude: number, altitude: number) => ScreenPoint {
  const worldSize = WORLD_TILES * 2 ** camera.zoom;
  const pixelsPerMeter =
    worldSize /
    (2 *
      Math.PI *
      EARTH_RADIUS_METERS *
      Math.cos((camera.latitude * Math.PI) / 180));
  const distance = (0.5 / Math.tan(camera.fov / 2)) * camera.height;
  const centerX = mercatorX(camera.longitude) * worldSize;
  const centerY = mercatorY(camera.latitude) * worldSize;
  let matrix = perspectiveMatrix(camera.fov, camera.width / camera.height);
  matrix = scaleColumns(matrix, [1, -1, 1]);
  matrix = translate(matrix, [0, 0, -distance]);
  matrix = rotateX(matrix, (camera.pitch * Math.PI) / 180);
  matrix = rotateZ(matrix, (-camera.bearing * Math.PI) / 180);
  matrix = translate(matrix, [-centerX, -centerY, 0]);
  matrix = scaleColumns(matrix, [1, 1, pixelsPerMeter]);
  return (longitude, latitude, altitude) => {
    const worldX = mercatorX(longitude) * worldSize;
    const worldY = mercatorY(latitude) * worldSize;
    const worldZ = altitude * pixelsPerMeter;
    const clipX =
      at(matrix, 0) * worldX +
      at(matrix, 4) * worldY +
      at(matrix, 8) * worldZ +
      at(matrix, 12);
    const clipY =
      at(matrix, 1) * worldX +
      at(matrix, 5) * worldY +
      at(matrix, 9) * worldZ +
      at(matrix, 13);
    const depth =
      at(matrix, 3) * worldX +
      at(matrix, 7) * worldY +
      at(matrix, 11) * worldZ +
      at(matrix, 15);
    return {
      x: ((clipX / depth + 1) / 2) * camera.width,
      y: ((1 - clipY / depth) / 2) * camera.height,
    };
  };
}
