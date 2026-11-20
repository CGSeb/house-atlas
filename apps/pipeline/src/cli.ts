import { extract } from './extract.ts';
import { load } from './load.ts';
import { validate } from './validate.ts';

const COMMANDS: Record<string, (args: string[]) => Promise<unknown>> = {
  extract,
  load: () => load(),
  validate: () => validate(),
};

const name = process.argv[2] ?? '';
const command = COMMANDS[name];
if (command === undefined) {
  process.stderr.write(
    `usage: pipeline <${Object.keys(COMMANDS).join('|')}>\n`,
  );
  process.exit(2);
}
process.stdout.write(
  `${JSON.stringify(await command(process.argv.slice(3)), null, 2)}\n`,
);
