@AGENTS.md

## Claude Code

- `.claude/settings.json` runs three hooks. Before each Bash command or file edit, a guard denies pushes to `main`, force-pushes, hook bypasses and reading `.env`, and asks the user before a merge or a change to the files that define the checks. After each Edit or Write, the file is formatted with Prettier and linted with oxlint; a lint error comes back to you as hook feedback: fix it before moving on. When you finish a turn with uncommitted changes or commits not on `origin/main`, `pnpm check` runs; if it fails, you are sent back with its errors, up to 3 times in a row.
- In WSL, Node and pnpm live in `~/.local/bin`, which non-interactive shells do not have on their `PATH`: prefix commands with `export PATH="$HOME/.local/bin:$PATH"`.
