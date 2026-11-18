export const MAX_STOP_BLOCKS = 3;

export type StopDecision = 'allow' | 'block' | 'give-up';

/** There is work to check when the tree is dirty or commits are not on `origin/main` yet. */
export function hasWorkToCheck(status: string, commitsAhead: string): boolean {
  return status.trim() !== '' || Number(commitsAhead.trim()) > 0;
}

/** Sends the agent back on a failing check, a bounded number of times so that a run always ends. */
export function decideStop(
  checkPassed: boolean,
  previousBlocks: number,
): StopDecision {
  if (checkPassed) {
    return 'allow';
  }
  return previousBlocks < MAX_STOP_BLOCKS ? 'block' : 'give-up';
}
