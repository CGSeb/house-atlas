import { spawnSync } from 'node:child_process';
import {
  type GuardVerdict,
  evaluateCommand,
} from '../../scripts/command-guard.ts';
import { field, projectRoot, readHookInput } from './hook-input.ts';

function currentBranch(): string {
  return spawnSync('git', ['branch', '--show-current'], {
    cwd: projectRoot,
    encoding: 'utf8',
  }).stdout.trim();
}

function evaluate(): GuardVerdict | undefined {
  const command = field(readHookInput()['tool_input'], 'command');
  return typeof command === 'string'
    ? evaluateCommand(command, { branch: currentBranch() })
    : undefined;
}

const verdict = evaluate();
if (verdict !== undefined) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: verdict.decision,
        permissionDecisionReason: verdict.reason,
      },
    }),
  );
}
