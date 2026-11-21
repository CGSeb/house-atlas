import { HealthSchema, type Health } from '@house-atlas/shared';
import { CloudOff } from 'lucide-react';
import { Alert } from '@/components/alert';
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

export async function ApiBanner() {
  const health = await fetchHealth();
  if (health?.database === 'up') return null;

  return (
    <div className="flex-none px-4 pt-3 min-[720px]:px-6">
      <Alert icon={CloudOff} announce>
        Le service est momentanément indisponible : certaines informations
        peuvent manquer.
      </Alert>
    </div>
  );
}
