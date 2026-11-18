import { HealthSchema, type Health } from '@house-atlas/shared';
import { StatusIndicator } from '@/components/status-indicator';
import { serverEnv } from '@/lib/server-env';

async function fetchHealth(): Promise<Health | null> {
  try {
    const res = await fetch(`${serverEnv.API_URL}/health`);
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
      ? 'API injoignable'
      : health.database === 'up'
        ? `API ok · PostGIS ${health.postgis}`
        : 'API ok · base injoignable';
  const tone =
    health === null ? 'down' : health.status === 'ok' ? 'ok' : 'degraded';

  return <StatusIndicator tone={tone} label={label} />;
}
