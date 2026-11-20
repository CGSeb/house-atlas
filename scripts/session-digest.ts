import { z } from 'zod';

const MAX_TEXT = 400;
const MAX_CHECK_LINES = 8;
const REPEAT_THRESHOLD = 3;
const LARGEST_RESULTS = 5;

const entrySchema = z.object({
  type: z.string(),
  subtype: z.string().optional(),
  timestamp: z.string().optional(),
  isMeta: z.boolean().optional(),
  isCompactSummary: z.boolean().optional(),
  gitBranch: z.string().optional(),
  message: z
    .object({ content: z.union([z.string(), z.array(z.unknown())]) })
    .optional(),
  attachment: z
    .object({
      type: z.string(),
      hookName: z.string().optional(),
      stdout: z.string().optional(),
      blockingError: z.object({ blockingError: z.string() }).optional(),
    })
    .optional(),
});

const toolUseSchema = z.object({
  type: z.literal('tool_use'),
  id: z.string(),
  name: z.string(),
  input: z.record(z.string(), z.unknown()),
});

const toolResultSchema = z.object({
  type: z.literal('tool_result'),
  tool_use_id: z.string(),
  is_error: z.boolean().optional(),
  content: z.unknown(),
});

const textBlockSchema = z.object({ type: z.literal('text'), text: z.string() });

const guardOutputSchema = z.object({
  hookSpecificOutput: z.object({
    permissionDecision: z.string(),
    permissionDecisionReason: z.string().optional(),
  }),
});

type Entry = z.infer<typeof entrySchema>;

type SignalKind =
  'user' | 'tool-error' | 'denied' | 'lint' | 'check' | 'guard' | 'compact';

interface Signal {
  time: string;
  kind: SignalKind;
  text: string;
}

interface ToolCall {
  name: string;
  input: string;
  resultSize: number;
}

export interface Digest {
  start: string;
  end: string;
  branches: string[];
  signals: Signal[];
  calls: ToolCall[];
}

function parseLine(line: string): Entry | undefined {
  try {
    const value: unknown = JSON.parse(line);
    const parsed = entrySchema.safeParse(value);
    return parsed.success ? parsed.data : undefined;
  } catch {
    return undefined;
  }
}

export function shorten(text: string, max = MAX_TEXT): string {
  const flat = text.replaceAll(/\s+/g, ' ').trim();
  return flat.length > max ? `${flat.slice(0, max)}…` : flat;
}

function describeInput(input: Record<string, unknown>): string {
  for (const key of ['command', 'file_path', 'pattern', 'description']) {
    const value = input[key];
    if (typeof value === 'string') {
      return value;
    }
  }
  return JSON.stringify(input);
}

function resultText(content: unknown): string {
  if (typeof content === 'string') {
    return content;
  }
  if (!Array.isArray(content)) {
    return '';
  }
  return content
    .map((block) => textBlockSchema.safeParse(block))
    .map((parsed) => (parsed.success ? parsed.data.text : ''))
    .join('\n');
}

function failingCheckLines(report: string): string {
  const lines = report.split('\n');
  const [first = '', ...rest] = lines;
  const failures = rest.filter((line) =>
    /error|fail|✗|×|not found|unused/i.test(line),
  );
  return [first, ...failures.slice(0, MAX_CHECK_LINES)].join(' | ');
}

function userSignal(entry: Entry): string | undefined {
  const content = entry.message?.content;
  if (entry.type !== 'user' || typeof content !== 'string') {
    return undefined;
  }
  if (entry.isMeta === true || entry.isCompactSummary === true) {
    return undefined;
  }
  return content.startsWith('<') ? undefined : content;
}

function attachmentSignal(
  entry: Entry,
): { kind: SignalKind; text: string } | undefined {
  const attachment = entry.attachment;
  const hook = attachment?.hookName ?? '';
  const blocking = attachment?.blockingError?.blockingError;
  if (attachment?.type === 'hook_blocking_error' && blocking !== undefined) {
    return hook === 'Stop'
      ? { kind: 'check', text: failingCheckLines(blocking) }
      : { kind: 'lint', text: blocking.replace(/^\[[^\]]*\]: /, '') };
  }
  if (attachment?.type !== 'hook_success' || attachment.stdout === undefined) {
    return undefined;
  }
  return guardSignal(attachment.stdout);
}

function guardSignal(
  stdout: string,
): { kind: SignalKind; text: string } | undefined {
  const parsed = guardOutputSchema.safeParse(parseJson(stdout));
  if (!parsed.success) {
    return undefined;
  }
  const { permissionDecision, permissionDecisionReason } =
    parsed.data.hookSpecificOutput;
  if (permissionDecision === 'allow') {
    return undefined;
  }
  return {
    kind: 'guard',
    text: `${permissionDecision}: ${permissionDecisionReason ?? ''}`,
  };
}

function parseJson(text: string): unknown {
  try {
    const value: unknown = JSON.parse(text);
    return value;
  } catch {
    return undefined;
  }
}

class DigestBuilder {
  readonly signals: Signal[] = [];
  readonly calls = new Map<string, ToolCall>();
  readonly branches = new Set<string>();

  add(entry: Entry): void {
    const time = entry.timestamp ?? '';
    if (entry.gitBranch !== undefined && entry.gitBranch !== '') {
      this.branches.add(entry.gitBranch);
    }
    const user = userSignal(entry);
    if (user !== undefined) {
      this.push(time, 'user', user);
    }
    const hook = attachmentSignal(entry);
    if (hook !== undefined) {
      this.push(time, hook.kind, hook.text);
    }
    if (entry.type === 'system' && entry.subtype === 'compact_boundary') {
      this.push(time, 'compact', 'context compacted');
    }
    const content = entry.message?.content;
    if (Array.isArray(content)) {
      content.forEach((block) => this.addBlock(time, block));
    }
  }

  private addBlock(time: string, block: unknown): void {
    const use = toolUseSchema.safeParse(block);
    if (use.success) {
      const input = describeInput(use.data.input);
      this.calls.set(use.data.id, {
        name: use.data.name,
        input,
        resultSize: 0,
      });
      return;
    }
    const result = toolResultSchema.safeParse(block);
    if (!result.success) {
      return;
    }
    const call = this.calls.get(result.data.tool_use_id);
    const text = resultText(result.data.content);
    if (call !== undefined) {
      call.resultSize = text.length;
    }
    if (result.data.is_error === true) {
      const kind = /denied|rejected/i.test(text) ? 'denied' : 'tool-error';
      const what =
        call === undefined ? '' : `${call.name} \`${call.input}\` → `;
      this.push(time, kind, `${what}${text}`);
    }
  }

  private push(time: string, kind: SignalKind, text: string): void {
    this.signals.push({ time, kind, text: shorten(text) });
  }
}

export function digestSession(text: string): Digest {
  const builder = new DigestBuilder();
  const times: string[] = [];
  for (const line of text.split('\n')) {
    const entry = line.trim() === '' ? undefined : parseLine(line);
    if (entry !== undefined) {
      builder.add(entry);
      if (entry.timestamp !== undefined) {
        times.push(entry.timestamp);
      }
    }
  }
  return {
    start: times[0] ?? '',
    end: times.at(-1) ?? '',
    branches: [...builder.branches],
    signals: builder.signals,
    calls: [...builder.calls.values()],
  };
}

function countBy(values: readonly string[]): [string, number][] {
  const counts = new Map<string, number>();
  for (const value of values) {
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]);
}

function clock(timestamp: string): string {
  return timestamp.slice(11, 16);
}

function section(title: string, lines: readonly string[]): string[] {
  return [`\n## ${title}\n`, ...(lines.length === 0 ? ['- none'] : lines)];
}

export function formatDigest(digest: Digest): string {
  const tools = countBy(digest.calls.map((call) => call.name));
  const repeated = countBy(
    digest.calls.filter((call) => call.name === 'Bash').map((c) => c.input),
  ).filter(([, count]) => count >= REPEAT_THRESHOLD);
  const largest = digest.calls
    .toSorted((a, b) => b.resultSize - a.resultSize)
    .slice(0, LARGEST_RESULTS);
  return [
    `From ${digest.start} to ${digest.end} (UTC), branches: ${digest.branches.join(', ')}`,
    ...section(
      `Signals (${String(digest.signals.length)})`,
      digest.signals.map((s) => `- ${clock(s.time)} **${s.kind}** ${s.text}`),
    ),
    ...section(`Tool calls (${String(digest.calls.length)})`, [
      tools.map(([name, count]) => `${name} ${String(count)}`).join(', '),
    ]),
    ...section(
      'Largest results',
      largest.map(
        (c) =>
          `- ${String(Math.round(c.resultSize / 1000))} k chars: ${c.name} \`${shorten(c.input, 120)}\``,
      ),
    ),
    ...section(
      'Commands run 3 times or more',
      repeated.map(
        ([input, n]) => `- ${String(n)}× \`${shorten(input, 160)}\``,
      ),
    ),
  ].join('\n');
}
