import { basename } from 'node:path';
import { isProtectedPath, repositoryPath } from './protected-paths.ts';

export interface GuardVerdict {
  decision: 'deny' | 'ask';
  reason: string;
}

export interface GuardContext {
  branch: string;
  root: string;
}

const MAIN_BRANCH = 'main';
const SEPARATORS = new Set(['\n', ';', '&', '|', '(', ')']);
const REDIRECTIONS = new Set(['<', '>']);
const SHELLS = new Set(['sh', 'bash', 'zsh']);
const WRITERS = new Set(['rm', 'mv', 'cp', 'tee', 'truncate']);
const ENV_READERS = new Set([
  '.',
  'awk',
  'base64',
  'bat',
  'cat',
  'cut',
  'grep',
  'head',
  'less',
  'more',
  'nl',
  'od',
  'rg',
  'sed',
  'sort',
  'source',
  'strings',
  'tail',
  'xxd',
]);

const HEREDOC =
  /<<-?\s*(['"]?)(\w+)\1([^\n]*)\n[\s\S]*?\n[ \t]*\2[ \t]*(?=\n|$)/g;

const deny = (reason: string): GuardVerdict => ({ decision: 'deny', reason });
const ask = (reason: string): GuardVerdict => ({ decision: 'ask', reason });

/** Splits a shell line into commands and words; quoted text and heredoc bodies stay data. */
function parseCommands(source: string): string[][] {
  const text = source.replaceAll(HEREDOC, ' $3');
  const commands: string[][] = [[]];
  let word = '';
  let quote = '';
  const flush = (): void => {
    if (word !== '') commands.at(-1)?.push(word);
    word = '';
  };
  for (let index = 0; index < text.length; index += 1) {
    const char = text.charAt(index);
    if (quote !== '') {
      if (char === quote) quote = '';
      else word += char;
    } else if (char === '\\') {
      index += 1;
      word += text.charAt(index);
    } else if (char === '"' || char === "'") {
      quote = char;
    } else if (char === ' ' || char === '\t') {
      flush();
    } else if (SEPARATORS.has(char)) {
      flush();
      commands.push([]);
    } else if (REDIRECTIONS.has(char)) {
      flush();
      commands.at(-1)?.push(char);
    } else {
      word += char;
    }
  }
  flush();
  return commands.filter((command) => command.length > 0);
}

const hasShortFlag = (arg: string, flag: string): boolean =>
  /^-[a-zA-Z]+$/.test(arg) && arg.includes(flag);

function isEnvFile(path: string): boolean {
  return /^\.env(\.(?!example$).+)?$/.test(basename(path));
}

function parseGit(args: string[]): {
  configs: string[];
  subcommand: string | undefined;
  rest: string[];
} {
  const configs: string[] = [];
  let index = 0;
  while (args[index]?.startsWith('-') === true) {
    const flag = args[index];
    if (flag === '-c') configs.push(args[index + 1] ?? '');
    index += flag === '-c' || flag === '-C' ? 2 : 1;
  }
  return { configs, subcommand: args[index], rest: args.slice(index + 1) };
}

function pushTarget(refspec: string, branch: string): string {
  const destination = (refspec.split(':').at(-1) ?? '')
    .replace(/^\+/, '')
    .replace(/^refs\/heads\//, '');
  return destination === 'HEAD' ? branch : destination;
}

function checkPush(rest: string[], branch: string): GuardVerdict | undefined {
  const positional = rest.filter((arg) => !arg.startsWith('-'));
  const refspecs = positional.slice(1);
  const forced =
    rest.some(
      (arg) =>
        arg === '--force' || arg === '--mirror' || hasShortFlag(arg, 'f'),
    ) || refspecs.some((refspec) => refspec.startsWith('+'));
  if (forced) {
    return deny(
      'Force-pushing is not allowed: use --force-with-lease on your own branch.',
    );
  }
  const targets =
    refspecs.length > 0
      ? refspecs.map((refspec) => pushTarget(refspec, branch))
      : [branch];
  return targets.includes(MAIN_BRANCH)
    ? deny('Never push to main: push a branch and open a pull request.')
    : undefined;
}

function checkGit(args: string[], branch: string): GuardVerdict | undefined {
  const { configs, subcommand, rest } = parseGit(args);
  const bypass = deny(
    'Git hooks must run: fix what they report instead of bypassing them.',
  );
  if (configs.some((config) => /^core\.hookspath=/i.test(config))) {
    return bypass;
  }
  if (rest.includes('--no-verify')) {
    return bypass;
  }
  if (subcommand === 'commit' && rest.some((a) => hasShortFlag(a, 'n'))) {
    return bypass;
  }
  return subcommand === 'push' ? checkPush(rest, branch) : undefined;
}

function checkRedirections(
  words: string[],
  root: string,
): GuardVerdict | undefined {
  for (const [index, word] of words.entries()) {
    const target = words[index + 1];
    if (word === '<' && target !== undefined && isEnvFile(target)) {
      return deny('Never read .env: .env.example lists the variables.');
    }
    if (
      word === '>' &&
      target !== undefined &&
      isProtectedPath(repositoryPath(target, root))
    ) {
      return ask(`This overwrites ${target}, which defines the checks.`);
    }
  }
  return undefined;
}

function checkFiles(
  program: string,
  args: string[],
  root: string,
): GuardVerdict | undefined {
  if (ENV_READERS.has(program) && args.some(isEnvFile)) {
    return deny('Never read .env: .env.example lists the variables.');
  }
  const writes =
    WRITERS.has(program) ||
    (program === 'sed' && args.some((arg) => arg.startsWith('-i')));
  const target = writes
    ? args.find((arg) => isProtectedPath(repositoryPath(arg, root)))
    : undefined;
  return target === undefined
    ? undefined
    : ask(`This changes ${target}, which defines the checks.`);
}

function nestedScript(program: string, args: string[]): string | undefined {
  if (program === 'eval') {
    return args.join(' ');
  }
  if (!SHELLS.has(program)) {
    return undefined;
  }
  const flag = args.findIndex((arg) => /^-[a-z]*c$/.test(arg));
  return flag === -1 ? undefined : args[flag + 1];
}

function checkCommand(words: string[], context: GuardContext): GuardVerdict[] {
  const start = words.findIndex((word) => !/^[A-Za-z_]\w*=/.test(word));
  const assignments = start === -1 ? words : words.slice(0, start);
  const [first = '', ...args] = start === -1 ? [] : words.slice(start);
  const program = basename(first);
  const script = nestedScript(program, args);
  const isMerge =
    (program === 'gh' || program === 'gh.exe') &&
    args[0] === 'pr' &&
    args[1] === 'merge';
  return [
    assignments.includes('LEFTHOOK=0')
      ? deny('Git hooks must run: do not disable lefthook.')
      : undefined,
    program === 'git' ? checkGit(args, context.branch) : undefined,
    isMerge ? ask('Merging a pull request needs approval.') : undefined,
    checkRedirections(words, context.root),
    checkFiles(program, args, context.root),
    ...(script === undefined ? [] : allVerdicts(script, context)),
  ].filter((verdict) => verdict !== undefined);
}

function allVerdicts(source: string, context: GuardContext): GuardVerdict[] {
  return parseCommands(source).flatMap((words) => checkCommand(words, context));
}

/**
 * Catches the mistakes an unattended agent can make through the shell. It is a guardrail, not a
 * sandbox: a determined script can still get around it.
 */
export function evaluateCommand(
  source: string,
  context: GuardContext,
): GuardVerdict | undefined {
  const verdicts = allVerdicts(source, context);
  return verdicts.find(({ decision }) => decision === 'deny') ?? verdicts[0];
}

/** Same rule as the shell writers, for the file editing tools. */
export function evaluateEdit(
  path: string,
  root: string,
): GuardVerdict | undefined {
  const file = repositoryPath(path, root);
  return isProtectedPath(file)
    ? ask(`${file} defines the checks: changing it needs approval.`)
    : undefined;
}
