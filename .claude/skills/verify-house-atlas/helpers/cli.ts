/** An error in how the harness was called: printed without a stack trace. */
export class UsageError extends Error {}

export interface Cli {
  positional: string[];
  options: Map<string, string | true>;
}

/** Parses `a b --key value --flag` into positional arguments and options. */
export function parseArgs(argv: readonly string[]): Cli {
  const positional: string[] = [];
  const options = new Map<string, string | true>();
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index] ?? '';
    if (!arg.startsWith('--')) {
      positional.push(arg);
      continue;
    }
    const next = argv[index + 1];
    if (next === undefined || next.startsWith('--')) {
      options.set(arg.slice(2), true);
    } else {
      options.set(arg.slice(2), next);
      index += 1;
    }
  }
  return { positional, options };
}

export function option(cli: Cli, name: string): string | undefined {
  const value = cli.options.get(name);
  return typeof value === 'string' ? value : undefined;
}

export function flag(cli: Cli, name: string): boolean {
  return cli.options.get(name) === true;
}

export function requireOption(cli: Cli, name: string): string {
  const value = option(cli, name);
  if (value === undefined) {
    throw new UsageError(`--${name} <value> is required`);
  }
  return value;
}

export function oneOf<T extends string>(
  value: string | undefined,
  allowed: readonly T[],
  what: string,
): T {
  const found = allowed.find((candidate) => candidate === value);
  if (found === undefined) {
    throw new UsageError(
      `${what} must be one of ${allowed.join(', ')} (got ${value ?? 'nothing'})`,
    );
  }
  return found;
}

/** Prints a result for the agent as indented JSON. */
export function out(value: unknown): void {
  process.stdout.write(`${JSON.stringify(value, null, 2)}\n`);
}
