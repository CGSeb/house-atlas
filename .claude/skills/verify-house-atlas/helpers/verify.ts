import { browser } from './browser.ts';
import { type Cli, UsageError, oneOf, parseArgs } from './cli.ts';
import { doctor } from './doctor.ts';
import { journey } from './journey.ts';
import { launch } from './launch.ts';
import { replay } from './replay.ts';
import { db, http } from './requests.ts';
import { evidence, stop, teardown } from './teardown.ts';
import { COMMANDS, type Command } from './vocabulary.ts';

const USAGE = `pnpm verify <command> [options]

  launch [--dataset pilot] [--offline-basemap]
                                 migrated database (empty, or with the pilot territory) + production build + API + front + tile server + browser in Docker
  doctor                         read-only health check of the launched instance (exit 1 with problems)
  browser <action> [options]     one browser action, always with --feature <id>:
      goto --url /               click|expect-visible --role button --name "…"   fill --role textbox --name "…" --value "…"
      press --key Escape         expect-text|expect-no-text --text "…"           expect-url --url /…
      expect-value --role searchbox --name "…" --value "…"   (what a field holds)
      expect-painted --role region --name "Carte de France" [--min-colors 24]
      snapshot --path end.aria.txt   screenshot --path end.png    (--viewport 390x844, --color-scheme dark on any action)
  journey --feature <id> '<action> …' '<action> …'   several browser actions in one page (map position, open panels)
      expect-map-idle|click-map --lon 1.5 --lat 43.6 --role region --name "Carte de France"   expect-map-view --min-zoom 6
  replay [feature …] [--offline-basemap]   runs the recipes of the feature sheets, each on a fresh run; report in .verify/replay-report.json
  http <GET|HEAD|OPTIONS> <path> [--service api|web] [--expect-status 200] [--expect-text …] [--feature <id> --path name.json]
  db "SELECT …" [--expect-text …] [--feature <id> --path name.json]   read-only SQL on the run's database
  stop --service api|web         stop one server of the run (to see what a user sees when it is down)
  evidence                       list the proof files of the run
  teardown                       stop everything the run started, drop its database; evidence stays in .verify/<run>/evidence`;

const HANDLERS: Record<Command, (cli: Cli) => Promise<void> | void> = {
  launch,
  doctor,
  browser,
  journey,
  replay,
  http,
  db,
  stop,
  evidence,
  teardown,
};

async function main(): Promise<void> {
  const cli = parseArgs(process.argv.slice(2));
  if (cli.positional[0] === undefined) {
    process.stdout.write(`${USAGE}\n`);
    return;
  }
  await HANDLERS[oneOf(cli.positional[0], COMMANDS, 'command')](cli);
}

try {
  await main();
} catch (error) {
  process.stderr.write(
    `${error instanceof Error ? error.message : String(error)}\n`,
  );
  process.exitCode = error instanceof UsageError ? 2 : 1;
}
