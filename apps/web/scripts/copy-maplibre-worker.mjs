// Copie le worker de MapLibre dans public/ : une fois empaqueté par Next.js,
// MapLibre ne retrouve plus ce fichier à côté de son propre script.
// Lancé avant `next dev` et `next build` ; la copie n'est pas versionnée.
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
