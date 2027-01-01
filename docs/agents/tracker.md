# Issue tracker: GitHub

Issues for this repository live on GitHub Issues. Every operation goes through the [GitHub CLI](https://cli.github.com/), `gh`, called here as the Windows `gh.exe` from WSL, which cannot read the repository from the clone: every command names it with `--repo CGSeb/house-atlas`. The factorydeck skills name the operations below in **bold**; run the command written here. `/setup-factory` wrote this file and checked each command against the installed `gh`; edit it when your setup differs.

- Tracker: GitHub Issues
- CLI: `gh.exe` (the Windows GitHub CLI, called from WSL)
- Repository: `CGSeb/house-atlas`
- An issue's reference is `#<n>`; `<n>` in the commands is the issue number, the reference without its `#`.
- A flow state (`issues.labels.<key>`) is a label of the issue; **Move an issue's state** moves it from the label `<from>` to the label `<to>`.

Pass multi-line text as a file (`--body-file <file>`); with a Windows `gh.exe` under WSL, convert the path with `wslpath -w` first.

If the machine running the commands has no `gh.exe` (a runner on native Linux), run the same commands with `gh`.

## Issues

- **List the queue**: `gh.exe issue list --label <spec> --label <ready> --state open --json number,title --jq 'sort_by(.title)' --repo CGSeb/house-atlas`
- **Read an issue**: `gh.exe issue view <n> --json number,title,body,labels,state --repo CGSeb/house-atlas`
- **List open issues of a label**: `gh.exe issue list --label <label> --state open --limit 100 --search "sort:updated-desc" --json number,title,body --repo CGSeb/house-atlas` (the 100 most recently updated)
- **Open blockers**: `gh.exe api repos/CGSeb/house-atlas/issues/<n>/dependencies/blocked_by --jq '[.[] | select(.state == "open") | .number]'`
- **Add a blocker**: `gh.exe api -X POST repos/CGSeb/house-atlas/issues/<n>/dependencies/blocked_by -F issue_id=<id>`, where `<id>` is the blocker's database id: `gh.exe api repos/CGSeb/house-atlas/issues/<blocker> --jq .id`, not its number.
- **Create an issue**: `gh.exe issue create --title "<title>" --label <label> --body-file <file> --repo CGSeb/house-atlas`
- **Edit an issue body**: `gh.exe issue edit <n> --body-file <file> --repo CGSeb/house-atlas` (replaces the whole body: read it with **Read an issue** right before).
- **Comment on an issue**: `gh.exe issue comment <n> --body-file <file> --repo CGSeb/house-atlas`
- **Move an issue's state**: `gh.exe issue edit <n> --remove-label <from> --add-label <to> --repo CGSeb/house-atlas`
- **Hand an issue to the person**: `gh.exe issue edit <n> --add-assignee <person> --repo CGSeb/house-atlas`
- **Close a delivered issue**: `gh.exe issue close <n> --reason completed --comment "Delivered by #<pr>, merged into <base>." --repo CGSeb/house-atlas && gh.exe issue edit <n> --remove-label <review> --repo CGSeb/house-atlas`
- **List labels**: `gh.exe label list --limit 200 --repo CGSeb/house-atlas`
- **Create a label**: `gh.exe label create <label> --description "<role>" --repo CGSeb/house-atlas`

A pull request body containing `Closes <reference>` closes issue `<n>` when it merges.
