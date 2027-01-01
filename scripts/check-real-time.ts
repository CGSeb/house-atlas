import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript-legacy';

const TEST_FILE =
  /\.(test|spec|e2e-spec|stories)\.tsx?$|^(apps|packages)\/[^/]+\/test\/.*\.tsx?$|^tests\/.*\.tsx?$/;
const CLOCK = /\b(Date|performance)\.now\(\)/;
const UPPER_BOUNDS = new Set(['toBeLessThan', 'toBeLessThanOrEqual']);
const TIMER_MODULES = new Set(['timers/promises', 'node:timers/promises']);

const WAIT =
  'fixed real wait: wait for the event or the state the test needs (findBy…, waitFor, an awaited promise), or move a controlled clock (vi.useFakeTimers)';
const BOUND =
  'upper bound on real elapsed time: assert a count, a state or an event, or move a controlled clock (vi.useFakeTimers)';

export interface RealTimeUse {
  line: number;
  message: string;
}

export function isCheckedFile(path: string): boolean {
  return TEST_FILE.test(path);
}

function descendants(node: ts.Node): ts.Node[] {
  const found: ts.Node[] = [];
  const visit = (child: ts.Node): void => {
    found.push(child);
    ts.forEachChild(child, visit);
  };
  ts.forEachChild(node, visit);
  return found;
}

function calledName(node: ts.Node): string | null {
  if (!ts.isCallExpression(node)) return null;
  const { expression } = node;
  if (ts.isIdentifier(expression)) return expression.text;
  return ts.isPropertyAccessExpression(expression)
    ? expression.name.text
    : null;
}

function promiseTimers(file: ts.SourceFile): Set<string> {
  return new Set(
    file.statements
      .filter(ts.isImportDeclaration)
      .filter(
        ({ moduleSpecifier }) =>
          ts.isStringLiteral(moduleSpecifier) &&
          TIMER_MODULES.has(moduleSpecifier.text),
      )
      .flatMap(({ importClause }) => {
        const bindings = importClause?.namedBindings;
        return bindings !== undefined && ts.isNamedImports(bindings)
          ? [...bindings.elements]
          : [];
      })
      .filter(
        ({ name, propertyName }) =>
          (propertyName ?? name).text === 'setTimeout',
      )
      .map(({ name }) => name.text),
  );
}

function resolvesAfterTimer(node: ts.Node): boolean {
  if (!ts.isNewExpression(node) || node.expression.getText() !== 'Promise') {
    return false;
  }
  const executor = node.arguments?.[0];
  if (
    executor === undefined ||
    !(ts.isArrowFunction(executor) || ts.isFunctionExpression(executor))
  ) {
    return false;
  }
  const resolve = executor.parameters[0]?.name.getText();
  return descendants(executor).some((call) => {
    if (!ts.isCallExpression(call) || calledName(call) !== 'setTimeout') {
      return false;
    }
    const callback = call.arguments[0];
    if (callback === undefined) return false;
    return [callback, ...descendants(callback)].some(
      (child) => ts.isIdentifier(child) && child.text === resolve,
    );
  });
}

function insideLoop(node: ts.Node): boolean {
  for (
    let parent: ts.Node | undefined = node.parent;
    parent !== undefined;
    parent = parent.parent
  ) {
    if (ts.isIterationStatement(parent, false)) return true;
  }
  return false;
}

function isFixedWait(node: ts.Node, timers: Set<string>): boolean {
  const name = calledName(node);
  const waits =
    resolvesAfterTimer(node) ||
    name === 'waitForTimeout' ||
    (name !== null && timers.has(name));
  return waits && !insideLoop(node);
}

function clockVariables(nodes: ts.Node[]): Set<string> {
  return new Set(
    nodes
      .filter(ts.isVariableDeclaration)
      .filter(({ initializer }) => CLOCK.test(initializer?.getText() ?? ''))
      .map(({ name }) => name.getText()),
  );
}

function isTimeBound(node: ts.Node, clocks: Set<string>): boolean {
  if (
    !ts.isCallExpression(node) ||
    !ts.isPropertyAccessExpression(node.expression) ||
    !UPPER_BOUNDS.has(node.expression.name.text)
  ) {
    return false;
  }
  const subject = node.expression.expression;
  return (
    CLOCK.test(subject.getText()) ||
    descendants(subject).some(
      (child) => ts.isIdentifier(child) && clocks.has(child.text),
    )
  );
}

export function realTimeUses(source: string): RealTimeUse[] {
  const file = ts.createSourceFile(
    'file.tsx',
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const nodes = descendants(file);
  const timers = promiseTimers(file);
  const clocks = clockVariables(nodes);
  return nodes.flatMap((node) => {
    const line = file.getLineAndCharacterOfPosition(node.getStart()).line + 1;
    if (isFixedWait(node, timers)) return [{ line, message: WAIT }];
    return isTimeBound(node, clocks) ? [{ line, message: BOUND }] : [];
  });
}

function testFiles(root: string): string[] {
  const listed = spawnSync(
    'git',
    ['ls-files', '--cached', '--others', '--exclude-standard'],
    { cwd: root, encoding: 'utf8' },
  );
  if (listed.status !== 0) {
    throw new Error(`git ls-files failed: ${listed.stderr.trim()}`);
  }
  return listed.stdout
    .split('\n')
    .filter((path) => isCheckedFile(path) && existsSync(join(root, path)));
}

if (import.meta.main) {
  const root = join(import.meta.dirname, '..');
  const problems = testFiles(root).flatMap((path) =>
    realTimeUses(readFileSync(join(root, path), 'utf8')).map(
      ({ line, message }) => `  - ${path}:${line}: ${message}`,
    ),
  );
  if (problems.length > 0) {
    process.stderr.write(
      `Tests that depend on real time:\n${problems.join('\n')}\n`,
    );
    process.exit(1);
  }
  process.stdout.write('No test depends on real time.\n');
}
