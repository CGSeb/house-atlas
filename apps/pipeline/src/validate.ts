import { z } from 'zod';
import { CHECKS, type CheckResult, evaluateCheck } from './checks.ts';
import { databaseUrl } from './config.ts';
import { withPostgres } from './postgres.ts';

const MeasureSchema = z.object({
  matched: z.number().int(),
  total: z.number().int(),
});

export interface ValidationReport {
  passed: boolean;
  checks: CheckResult[];
}

/** Measures the loaded territory. Sets a failing exit code when a check is below its minimum. */
export async function validate(url = databaseUrl()): Promise<ValidationReport> {
  const checks = await withPostgres(url, async (client) => {
    const results: CheckResult[] = [];
    for (const check of CHECKS) {
      const { rows } = await client.query(check.sql);
      results.push(evaluateCheck(check, MeasureSchema.parse(rows[0])));
    }
    return results;
  });
  const passed = checks.every((check) => check.passed);
  if (!passed) {
    process.exitCode = 1;
  }
  return { passed, checks };
}
