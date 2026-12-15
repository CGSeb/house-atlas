# Git host: GitHub

Pull requests and CI for this repository live on GitHub; its issues live in the tracker file named by `tracker.commands` of `factory.yml` (`docs/agents/tracker.md`). Every operation goes through the [GitHub CLI](https://cli.github.com/), `gh`, called here as the Windows `gh.exe` from WSL, which cannot read the repository from the clone: every command names it with `--repo CGSeb/house-atlas`. The factorydeck skills name the operations below in **bold**; run the command written here. `/setup-factory` wrote this file and checked each command against the installed `gh`; edit it when your setup differs.

- CLI: `gh.exe` (the Windows GitHub CLI, called from WSL)
- Repository: `CGSeb/house-atlas`
- A change request is a **pull request**, numbered in the same space as issues.

Pass multi-line text as a file (`--body-file <file>`); with a Windows `gh.exe` under WSL, convert the path with `wslpath -w` first.

If the CLI named above is a Windows `gh.exe` and the machine running the commands has none (a runner on native Linux), run the same commands with `gh`.

## Pull requests

- **Open a pull request**: `gh.exe pr create --base <main> --head <branch> --title "<title>" --body-file <file> --repo CGSeb/house-atlas`
- **Update a pull request's body**: `gh.exe pr edit <pr> --body-file <file> --repo CGSeb/house-atlas`
- **Merged pull requests of a branch**: `gh.exe pr list --head <branch> --state merged --json number --jq length --repo CGSeb/house-atlas`
- **Pull request facts**: `gh.exe pr view <pr> --json state,isDraft,baseRefName,headRefName,headRefOid,mergeable,statusCheckRollup,files,closingIssuesReferences --repo CGSeb/house-atlas`. Passing check conclusions: `SUCCESS`, `NEUTRAL`, `SKIPPED`. `mergeable: CONFLICTING` means a conflict with the base: GitHub runs no CI on it.
- **Commits behind main**: `gh.exe api repos/CGSeb/house-atlas/compare/<main>...<head sha> --jq .behind_by`
- **Pull request diff**: `gh.exe pr diff <pr> --repo CGSeb/house-atlas`
- **Read pull request comments**: `gh.exe pr view <pr> --comments --repo CGSeb/house-atlas`
- **Comment on a pull request**: `gh.exe pr comment <pr> --body-file <file> --repo CGSeb/house-atlas`
- **Merge a pull request**: `gh.exe pr merge <pr> --squash --delete-branch --subject "<title>" --match-head-commit <head sha> --repo CGSeb/house-atlas` (`--merge` or `--rebase` for the other merge methods). GitHub refuses it if the branch moved since `<head sha>`.
- **Arm auto-merge**: `gh.exe pr merge <pr> --auto --squash --delete-branch --subject "<title>" --match-head-commit <head sha> --repo CGSeb/house-atlas` (`--merge` or `--rebase` for the other merge methods). GitHub merges it once the required checks pass on an up-to-date head. It needs **Allow auto-merge**, and a protected main branch with required checks: without them it merges at once, before CI.
- **Disarm auto-merge**: `gh.exe pr merge <pr> --disable-auto --repo CGSeb/house-atlas`
- **Hand a pull request to the person**: `gh.exe pr edit <pr> --add-assignee <person> --repo CGSeb/house-atlas`. GitHub does not let an author request its own review; the person finds it under « Assigned to you ».

## CI

- **Watch CI**: `gh.exe pr checks <pr> --watch --repo CGSeb/house-atlas`. « no checks reported » means no CI ran.
- **Failed CI log**: `gh.exe run view <run id> --log-failed --repo CGSeb/house-atlas` (the run id is in the failing check's link).

## Wiki

- **Read a wiki page**: the repository has no wiki (`has_wiki` is false, and the repository is private): there is no page to read.

## Main branch protection

- **Protect the main branch**: `gh.exe api -X PUT repos/CGSeb/house-atlas/branches/<main>/protection --input <file>` with `{"required_status_checks": {"strict": true, "contexts": [<check names>]}, "enforce_admins": false, "required_pull_request_reviews": null, "restrictions": null}`. Needs admin rights; private repositories need a paid plan.
- **Allow auto-merge**: `gh.exe api -X PATCH repos/CGSeb/house-atlas -F allow_auto_merge=true`. Needs admin rights; like protection, a private repository on GitHub Free does not offer it.
