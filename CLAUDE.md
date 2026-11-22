@AGENTS.md

## Claude Code

- `.claude/settings.json` runs two hooks. Before each Bash command, a guard denies pushes to `main`, force-pushes without `--force-with-lease`, hook bypasses and reading `.env`. After each Edit or Write, the file is formatted with Prettier and linted with oxlint; a lint error comes back to you as hook feedback: fix it before moving on.
- The agent workflow skills (`build-feature`, `check-spec`, `retro`, `write-spec`…) come from the factorydeck-skills plugin; its stop gate runs `checks.command` of `docs/agents/factory.yml` before you stop.
- In WSL, Node and pnpm live in `~/.local/bin`, which non-interactive shells do not have on their `PATH`: prefix commands with `export PATH="$HOME/.local/bin:$PATH"`.
