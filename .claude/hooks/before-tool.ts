import { spawnSync } from 'node:child_process';
import {
  type GuardVerdict,
  evaluateCommand,
  evaluateEdit,
} from '../../scripts/command-guard.ts';
import { field, projectRoot, readHookInput } from './hook-input.ts';

function currentBranch(): string {
  return spawnSync('git', ['branch', '--show-current'], {
    cwd: projectRoot,
    encoding: 'utf8',
  }).stdout.trim();
}

function evaluate(): GuardVerdict | undefined {
  const input = readHookInput();
  const toolInput = input['tool_input'];
  const command = field(toolInput, 'command');
  if (input['tool_name'] === 'Bash' && typeof command === 'string') {
    return evaluateCommand(command, {
      branch: currentBranch(),
      root: projectRoot,
    });
  }
  const filePath = field(toolInput, 'file_path');
  return typeof filePath === 'string'
    ? evaluateEdit(filePath, projectRoot)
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
