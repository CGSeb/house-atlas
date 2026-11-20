import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, join } from 'node:path';
import { z } from 'zod';
import { findSession, sessionsFolder } from './session-files.ts';

const MILLION = 1_000_000;

const PRICES = [
  { family: 'opus', input: 4, cacheWrite: 5, cacheRead: 0.2, output: 20 },
  { family: 'sonnet', input: 2, cacheWrite: 2.5, cacheRead: 0.1, output: 10 },
  {
    family: 'haiku',
    input: 0.1,
    cacheWrite: 0.125,
    cacheRead: 0.01,
    output: 0.5,
  },
] as const;

const usageEntrySchema = z.object({
  type: z.literal('assistant'),
  timestamp: z.string().optional(),
  uuid: z.string().optional(),
  message: z.object({
    id: z.string().optional(),
    model: z.string().optional(),
    usage: z.object({
      input_tokens: z.number().default(0),
      cache_creation_input_tokens: z.number().default(0),
      cache_read_input_tokens: z.number().default(0),
      output_tokens: z.number().default(0),
    }),
  }),
});

const metaSchema = z.object({ description: z.string().optional() });

export interface Usage {
  calls: number;
  input: number;
  cacheWrite: number;
  cacheRead: number;
  output: number;
  models: string[];
}

export interface AgentUsage {
  name: string;
  usage: Usage;
}

export interface Window {
  since?: string;
  until?: string;
}

function inWindow(timestamp: string | undefined, window: Window): boolean {
  if (timestamp === undefined) {
    return true;
  }
  return (
    (window.since === undefined || timestamp >= window.since) &&
    (window.until === undefined || timestamp <= window.until)
  );
}

function parseLine(line: string): z.infer<typeof usageEntrySchema> | undefined {
  try {
    const parsed = usageEntrySchema.safeParse(JSON.parse(line));
    return parsed.success ? parsed.data : undefined;
  } catch {
    return undefined;
  }
}

export function usageOf(log: string, window: Window = {}): Usage {
  const byMessage = new Map<string, z.infer<typeof usageEntrySchema>>();
  for (const line of log.split('\n')) {
    const entry = parseLine(line);
    if (entry !== undefined && inWindow(entry.timestamp, window)) {
      byMessage.set(entry.message.id ?? entry.uuid ?? line, entry);
    }
  }
  const entries = [...byMessage.values()];
  const sum = (
    pick: (u: (typeof entries)[number]['message']['usage']) => number,
  ): number =>
    entries.reduce((total, entry) => total + pick(entry.message.usage), 0);
  return {
    calls: entries.length,
    input: sum((u) => u.input_tokens),
    cacheWrite: sum((u) => u.cache_creation_input_tokens),
    cacheRead: sum((u) => u.cache_read_input_tokens),
    output: sum((u) => u.output_tokens),
    models: [
      ...new Set(entries.flatMap(({ message }) => message.model ?? [])),
    ].filter((model) => model !== '<synthetic>'),
  };
}

export function costOf(usage: Usage): number | undefined {
  const prices = usage.models.map((model) =>
    PRICES.find(({ family }) => model.includes(family)),
  );
  const price = prices[0];
  if (price === undefined || prices.some((other) => other !== price)) {
    return usage.calls === 0 ? 0 : undefined;
  }
  return (
    (usage.input * price.input +
      usage.cacheWrite * price.cacheWrite +
      usage.cacheRead * price.cacheRead +
      usage.output * price.output) /
    MILLION
  );
}

function addUsage(a: Usage, b: Usage): Usage {
  return {
    calls: a.calls + b.calls,
    input: a.input + b.input,
    cacheWrite: a.cacheWrite + b.cacheWrite,
    cacheRead: a.cacheRead + b.cacheRead,
    output: a.output + b.output,
    models: [...new Set([...a.models, ...b.models])],
  };
}

const tokens = (count: number): string =>
  count >= MILLION
    ? `${(count / MILLION).toFixed(2)} M`
    : `${(count / 1000).toFixed(1)} k`;

function row(name: string, usage: Usage, cost: number | undefined): string {
  const total = usage.input + usage.cacheWrite + usage.cacheRead + usage.output;
  const model = usage.models.map((m) => m.replace(/^claude-/, '')).join(', ');
  const price = cost === undefined ? '?' : `${cost.toFixed(2)} $`;
  return `| ${name} | ${model} | ${String(usage.calls)} | ${tokens(usage.input)} | ${tokens(usage.cacheWrite)} | ${tokens(usage.cacheRead)} | ${tokens(usage.output)} | ${tokens(total)} | ${price} |`;
}

export function formatReport(agents: AgentUsage[]): string {
  const total = agents.reduce<Usage>(
    (sum, { usage }) => addUsage(sum, usage),
    usageOf(''),
  );
  const costs = agents.map(({ usage }) => costOf(usage));
  const totalCost = costs.every((cost) => cost !== undefined)
    ? costs.reduce((sum, cost) => sum + cost, 0)
    : undefined;
  return [
    '| Agent | Model | Calls | Input | Cache write | Cache read | Output | Total | API cost |',
    '| --- | --- | --: | --: | --: | --: | --: | --: | --: |',
    ...agents.map(({ name, usage }, index) => row(name, usage, costs[index])),
    row('**Total**', total, totalCost),
  ].join('\n');
}

function subagents(folder: string, filter: RegExp | undefined): AgentUsage[] {
  if (!existsSync(folder)) {
    return [];
  }
  return readdirSync(folder)
    .filter((name) => name.endsWith('.jsonl'))
    .map((name) => {
      const meta = join(folder, name.replace(/\.jsonl$/, '.meta.json'));
      const parsed = existsSync(meta)
        ? metaSchema.safeParse(JSON.parse(readFileSync(meta, 'utf8')))
        : undefined;
      const description =
        parsed?.success === true ? parsed.data.description : undefined;
      return {
        name: description ?? basename(name, '.jsonl'),
        usage: usageOf(readFileSync(join(folder, name), 'utf8')),
      };
    })
    .filter(({ name }) => filter === undefined || filter.test(name))
    .sort((a, b) => a.name.localeCompare(b.name));
}

function sessionReport(
  path: string,
  options: Window & { filter?: RegExp },
): AgentUsage[] {
  const window: Window = {
    ...(options.since === undefined ? {} : { since: options.since }),
    ...(options.until === undefined ? {} : { until: options.until }),
  };
  return [
    {
      name: 'Orchestrator (this session)',
      usage: usageOf(readFileSync(path, 'utf8'), window),
    },
    ...subagents(
      join(path.replace(/\.jsonl$/, ''), 'subagents'),
      options.filter,
    ),
  ];
}

function option(args: string[], name: string): string | undefined {
  const index = args.indexOf(`--${name}`);
  return index === -1 ? undefined : args[index + 1];
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const session = args[0]?.startsWith('--') === false ? args[0] : undefined;
  const folder = sessionsFolder(process.cwd());
  const path = findSession(folder, session);
  if (path === undefined) {
    process.stderr.write(`No session log found in ${folder}\n`);
    process.exit(1);
  }
  const filter = option(args, 'filter');
  const since = option(args, 'since');
  const until = option(args, 'until');
  const report = sessionReport(path, {
    ...(since === undefined ? {} : { since }),
    ...(until === undefined ? {} : { until }),
    ...(filter === undefined ? {} : { filter: new RegExp(filter) }),
  });
  process.stdout.write(
    `# Tokens of session ${basename(path, '.jsonl')}\n\n${formatReport(report)}\n\nAPI cost at Anthropic's public rates per million tokens (Opus 5.5: 4 $ input, 5 $ cache write, 0.20 $ cache read, 20 $ output; Haiku 5.5: 0.10, 0.125, 0.01, 0.50). A subscription does not bill it as such: use it to compare runs.\n`,
  );
}
