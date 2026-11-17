@AGENTS.md

## Claude Code

- `.claude/settings.json` runs two hooks. After each Edit or Write, the file is formatted with Prettier and linted with oxlint; a lint error comes back to you as hook feedback: fix it before moving on. When you finish a turn with uncommitted changes, `pnpm check` runs; if it fails, you are sent back with its errors.
- In WSL, Node and pnpm live in `~/.local/bin`, which non-interactive shells do not have on their `PATH`: prefix commands with `export PATH="$HOME/.local/bin:$PATH"`.
