import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, join } from 'node:path';
import { z } from 'zod';
import { digestSession, formatDigest, shorten } from './session-digest.ts';

const LISTED_SESSIONS = 10;

const subagentMetaSchema = z.object({
  agentType: z.string().optional(),
  description: z.string().optional(),
});

/** Folder where Claude Code keeps the session logs of a working directory. */
export function sessionsFolder(cwd: string, home = homedir()): string {
  return join(home, '.claude', 'projects', cwd.replaceAll(/[^\w-]/g, '-'));
}

function sessionLogs(folder: string): string[] {
  if (!existsSync(folder)) {
    return [];
  }
  return readdirSync(folder)
    .filter((name) => name.endsWith('.jsonl'))
    .map((name) => join(folder, name))
    .sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs);
}

function subagentLogs(folder: string): string[] {
  return readdirSync(folder, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .flatMap((entry) => sessionLogs(join(folder, entry.name, 'subagents')));
}

/**
 * Resolves a session given as a path, a session id (prefix) or a subagent id;
 * with no session, the most recent log of the folder.
 */
export function findSession(
  folder: string,
  session: string | undefined,
): string | undefined {
  if (session?.endsWith('.jsonl') === true && existsSync(session)) {
    return session;
  }
  const logs = sessionLogs(folder);
  if (session === undefined) {
    return logs[0];
  }
  return [...logs, ...subagentLogs(folder)].find((path) => {
    const name = basename(path);
    return name.startsWith(session) || name.startsWith(`agent-${session}`);
  });
}

function firstUserPrompt(path: string): string {
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    const match = /"type":"user".*?"content":"((?:[^"\\]|\\.)*)"/.exec(line);
    if (match?.[1] !== undefined && !match[1].startsWith('<')) {
      return shorten(match[1].replaceAll(/\\n/g, ' '), 120);
    }
  }
  return '';
}

function sizeOf(path: string): string {
  return `${String(Math.round(statSync(path).size / 1000))} kB`;
}

export function listSessions(folder: string): string {
  return sessionLogs(folder)
    .slice(0, LISTED_SESSIONS)
    .map((path) => {
      const date = statSync(path).mtime.toISOString().slice(0, 16);
      return `- ${basename(path, '.jsonl')} ${date} ${sizeOf(path)}: ${firstUserPrompt(path)}`;
    })
    .join('\n');
}

function describeSubagent(log: string): string {
  const metaPath = log.replace(/\.jsonl$/, '.meta.json');
  const meta = existsSync(metaPath)
    ? subagentMetaSchema.safeParse(JSON.parse(readFileSync(metaPath, 'utf8')))
    : undefined;
  const description = meta?.success === true ? meta.data.description : '';
  const type = meta?.success === true ? meta.data.agentType : '';
  return `- ${basename(log, '.jsonl')} « ${description ?? ''} » (${type ?? ''}, ${sizeOf(log)})`;
}

export function digestFile(path: string): string {
  const subagents = sessionLogs(
    join(path.replace(/\.jsonl$/, ''), 'subagents'),
  );
  return [
    `# Session ${basename(path, '.jsonl')}\n`,
    `Log: ${path} (${sizeOf(path)})`,
    formatDigest(digestSession(readFileSync(path, 'utf8'))),
    `\n## Subagents (${String(subagents.length)})\n`,
    ...(subagents.length === 0
      ? ['- none']
      : subagents.map((log) => describeSubagent(log))),
  ].join('\n');
}

if (import.meta.main) {
  const folder = sessionsFolder(process.cwd());
  const argument = process.argv[2];
  if (argument === '--list') {
    process.stdout.write(`${listSessions(folder)}\n`);
  } else {
    const path = findSession(folder, argument);
    if (path === undefined) {
      process.stderr.write(`No session log found in ${folder}\n`);
      process.exit(1);
    }
    process.stdout.write(`${digestFile(path)}\n`);
  }
}
