import { isAbsolute, relative } from 'node:path';

const PROTECTED_PATTERNS: readonly RegExp[] = [
  /(^|\/)\.oxlintrc\.json$/,
  /(^|\/)\.?dependency-cruiser(\.base)?\.mjs$/,
  /(^|\/)tsconfig[^/]*\.json$/,
  /^packages\/tsconfig\//,
  /^knip\.json$/,
  /^turbo\.json$/,
  /^lefthook\.yml$/,
  /^\.lefthookrc$/,
  /^\.github\//,
  /^\.claude\/settings\.json$/,
  /^\.claude\/hooks\//,
  /^scripts\//,
];

/** The path relative to the repository root, whatever form it was written in. */
export function repositoryPath(path: string, root: string): string {
  const inside = isAbsolute(path) ? relative(root, path) : path;
  return inside.replace(/^(\.\/)+/, '');
}

/** Files that define the checks themselves: changing them needs a person's approval. */
export function isProtectedPath(path: string): boolean {
  return PROTECTED_PATTERNS.some((pattern) => pattern.test(path));
}
