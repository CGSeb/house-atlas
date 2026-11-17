// Once bundled by Next.js, MapLibre can no longer find its worker next to its
// own script, so it is copied into public/ (the copy is not versioned).
import { copyFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const distDir = dirname(require.resolve("maplibre-gl/package.json"));
const targetDir = join(import.meta.dirname, "..", "public", "maplibre");

mkdirSync(targetDir, { recursive: true });
copyFileSync(
  join(distDir, "dist", "maplibre-gl-worker.mjs"),
  join(targetDir, "maplibre-gl-worker.mjs"),
);
