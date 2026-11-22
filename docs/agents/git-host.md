# Git host: GitHub

Issues, pull requests and CI for this repository live on GitHub. Every operation goes through the [GitHub CLI](https://cli.github.com/), `gh`, called here as the Windows `gh.exe` from WSL, which cannot read the repository from the clone: every command names it with `--repo CGSeb/house-atlas`. The factorydeck skills name the operations below in **bold**; run the command written here. `/setup-factory` wrote this file and checked each command against the installed `gh`; edit it when your setup differs.

- CLI: `gh.exe` (the Windows GitHub CLI, called from WSL)
- Repository: `CGSeb/house-atlas`
- A change request is a **pull request**, numbered in the same space as issues.

Pass multi-line text as a file (`--body-file <file>`); with a Windows `gh.exe` under WSL, convert the path with `wslpath -w` first.

## Issues

- **List the queue**: `gh.exe issue list --label <spec> --label <ready> --state open --json number,title --jq 'sort_by(.title)' --repo CGSeb/house-atlas`
- **Read an issue**: `gh.exe issue view <n> --json number,title,body,labels,state --repo CGSeb/house-atlas`
- **Open blockers**: `gh.exe api repos/CGSeb/house-atlas/issues/<n>/dependencies/blocked_by --jq '[.[] | select(.state == "open") | .number]'`
- **Add a blocker**: `gh.exe api -X POST repos/CGSeb/house-atlas/issues/<n>/dependencies/blocked_by -F issue_id=<id>`, where `<id>` is the blocker's database id: `gh.exe api repos/CGSeb/house-atlas/issues/<blocker> --jq .id`, not its number.
- **Create an issue**: `gh.exe issue create --title "<title>" --label <label> --body-file <file> --repo CGSeb/house-atlas`
- **Comment on an issue**: `gh.exe issue comment <n> --body-file <file> --repo CGSeb/house-atlas`
- **Move an issue's labels**: `gh.exe issue edit <n> --remove-label <from> --add-label <to> --repo CGSeb/house-atlas`
- **Hand an issue to the person**: `gh.exe issue edit <n> --add-assignee <person> --repo CGSeb/house-atlas`
- **List labels**: `gh.exe label list --limit 200 --repo CGSeb/house-atlas`
- **Create a label**: `gh.exe label create <label> --description "<role>" --repo CGSeb/house-atlas`

## Pull requests

- **Open a pull request**: `gh.exe pr create --base <main> --head <branch> --title "<title>" --body-file <file> --repo CGSeb/house-atlas`
- **Update a pull request's body**: `gh.exe pr edit <pr> --body-file <file> --repo CGSeb/house-atlas`
- **Merged pull requests of a branch**: `gh.exe pr list --head <branch> --state merged --json number --jq length --repo CGSeb/house-atlas`
- **Pull request facts**: `gh.exe pr view <pr> --json state,isDraft,baseRefName,headRefName,headRefOid,statusCheckRollup,files,closingIssuesReferences --repo CGSeb/house-atlas`. Passing check conclusions: `SUCCESS`, `NEUTRAL`, `SKIPPED`.
- **Commits behind main**: `gh.exe api repos/CGSeb/house-atlas/compare/<main>...<head sha> --jq .behind_by`
- **Pull request diff**: `gh.exe pr diff <pr> --repo CGSeb/house-atlas`
- **Read pull request comments**: `gh.exe pr view <pr> --comments --repo CGSeb/house-atlas`
- **Comment on a pull request**: `gh.exe pr comment <pr> --body-file <file> --repo CGSeb/house-atlas`
- **Merge a pull request**: `gh.exe pr merge <pr> --squash --delete-branch --subject "<title>" --match-head-commit <head sha> --repo CGSeb/house-atlas` (`--merge` or `--rebase` for the other merge methods). GitHub refuses it if the branch moved since `<head sha>`.
- **Hand a pull request to the person**: `gh.exe pr edit <pr> --add-assignee <person> --repo CGSeb/house-atlas`. GitHub does not let an author request its own review; the person finds it under « Assigned to you ».

A pull request body containing `Closes #<n>` closes issue `<n>` when it merges.

## CI

- **Watch CI**: `gh.exe pr checks <pr> --watch --repo CGSeb/house-atlas`. « no checks reported » means no CI ran.
- **Failed CI log**: `gh.exe run view <run id> --log-failed --repo CGSeb/house-atlas` (the run id is in the failing check's link).

## Main branch protection

- **Protect the main branch**: `gh.exe api -X PUT repos/CGSeb/house-atlas/branches/<main>/protection --input <file>` with `{"required_status_checks": {"strict": true, "contexts": [<check names>]}, "enforce_admins": false, "required_pull_request_reviews": null, "restrictions": null}`. Needs admin rights; private repositories need a paid plan.
