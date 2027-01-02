export const denseFootprint = (() => {
  const ring: string[] = [];
  for (let index = 0; index < 200; index += 1) {
    const angle = (index / 200) * 2 * Math.PI;
    const wobble = 0.00005 * Math.sin(index / 3);
    const lon = 1.444 + (0.0008 + wobble) * Math.cos(angle);
    const lat = 43.604 + (0.0008 + wobble) * Math.sin(angle);
    ring.push(`${lon.toFixed(7)} ${lat.toFixed(7)}`);
  }
  ring.push(ring[0] ?? '');
  return `SRID=4326;POLYGON((${ring.join(', ')}))`;
})();
