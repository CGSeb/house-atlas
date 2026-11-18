const COLUMNS = 8;
const ROWS = 6;
const WEST = -5;
const SOUTH = 42;
const CELL = 1.6;

function cell(column: number, row: number): unknown {
  const west = WEST + column * CELL;
  const south = SOUTH + row * CELL;
  const channel = (value: number, size: number): number =>
    Math.round(150 + (value / size) * 90);
  return {
    type: 'Feature',
    properties: {
      color: `rgb(${channel(column, COLUMNS)}, ${channel(row, ROWS)}, 190)`,
    },
    geometry: {
      type: 'Polygon',
      coordinates: [
        [
          [west, south],
          [west + CELL, south],
          [west + CELL, south + CELL],
          [west, south + CELL],
          [west, south],
        ],
      ],
    },
  };
}

/** A plain colored grid over France: a run draws a real map without any network. */
export function offlineStyle(): unknown {
  const features = Array.from({ length: COLUMNS * ROWS }, (_, index) =>
    cell(index % COLUMNS, Math.floor(index / COLUMNS)),
  );
  return {
    version: 8,
    sources: {
      grid: {
        type: 'geojson',
        data: { type: 'FeatureCollection', features },
      },
    },
    layers: [
      {
        id: 'background',
        type: 'background',
        paint: { 'background-color': '#eef1ee' },
      },
      {
        id: 'grid',
        type: 'fill',
        source: 'grid',
        paint: { 'fill-color': ['get', 'color'] },
      },
    ],
  };
}
