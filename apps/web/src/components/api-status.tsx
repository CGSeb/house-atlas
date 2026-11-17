import { HealthSchema, type Health } from "@house-atlas/shared";

const API_URL = process.env.API_URL ?? "http://localhost:4000";

async function fetchHealth(): Promise<Health | null> {
  try {
    const res = await fetch(`${API_URL}/health`);
    if (!res.ok) return null;
    return HealthSchema.parse(await res.json());
  } catch {
    return null;
  }
}

/** Shows whether the API and its PostGIS database respond. Rendered on every request. */
export async function ApiStatus() {
  const health = await fetchHealth();

  const label =
    health === null
      ? "API injoignable"
      : health.database === "up"
        ? `API ok · PostGIS ${health.postgis}`
        : "API ok · base injoignable";
  const tone =
    health?.status === "ok"
      ? "bg-emerald-500"
      : health === null
        ? "bg-red-500"
        : "bg-amber-500";

  return (
    <span className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
      <span className={`size-2 rounded-full ${tone}`} aria-hidden />
      {label}
    </span>
  );
}
