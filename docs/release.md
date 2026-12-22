# Portfolio delivery and maintenance

The public site is [powusu.vercel.app](https://powusu.vercel.app). Its intended delivery path is the existing Vercel project connected to [prince272/prince272](https://github.com/prince272/prince272). Verify this in the provider before treating it as live. GitHub Actions runs checks. Only Vercel’s Git integration should publish. Commands below use PowerShell, Git and GitHub CLI. Vercel CLI commands require an authenticated session in the correct project and team.

## Prepare the project

| Setting | Required outcome |
| --- | --- |
| Repository | Protect the GitHub default branch `main` with pull requests and the actual CI check. Respect configured review requirements. Keep checks enabled for content-only changes. |
| Build | Root `.`, Next.js preset, Node 24, `npm ci`, `npm run build`, default Next.js output. Use the committed npm lockfile. |
| Generated files | Commit the reviewed PDF and README. Run Python generation locally and verify the files in CI. Hosting only needs the Next.js build. |
| Environments | Production on `main` only. Other branches receive isolated previews. Expose Vercel system variables so `VERCEL_ENV=preview` enables the indexing guard. No production credentials in preview builds or PR jobs. |
| Delivery | Keep the current team, project, domains, redirects and working production deployment. Do not create a replacement project or an additional deployment workflow. |

`.github/workflows/check.yml` runs the `verify` job on pushes to `main` and `portfolio/**`, pull requests targeting `main` and manual dispatch. It uses Node 24 and Python 3.13, read-only repository contents and no path filters. Only pushes to `main` use production build settings in CI. Check the observed job name on GitHub when configuring branch rules.

Before the first push, check branch, tag and PR triggers, app access, rulesets, webhooks, environments, deploy keys, scheduled jobs, build filters and other hosting integrations. Check the actual production settings, variable scopes, analytics, functions and storage. Keep identifiers and recovery records private. Resolve any unexpected writer or inaccessible project before changing delivery.

If reconnecting Git, first record the working deployment’s immutable URL, source revision, domains and project. Confirm that it remains available for rollback and that the new production branch is protected. Keep the existing aliases serving it. In the **same project**, verify the Git connection and production branch settings before enabling builds. If linking can immediately replace production, hold the cutover until the candidate has passed in an isolated, destination-backed preview. Never make a test change to a live alias.

## Verify a clean candidate

Review the diff and every outgoing commit. Include the generated files when appropriate. Exclude private archives, unapproved history, credentials, external file dependencies and local build output. Commit the reviewed changes on a feature branch. From the repository root with an active Python environment, use a new checkout to test what Git actually contains.

```powershell
git status --short --branch
git remote get-url origin
git fetch origin main
git diff --check origin/main...HEAD
git log --oneline origin/main..HEAD
$branch = git branch --show-current
$reviewed = git rev-parse HEAD
$clean = Join-Path ([IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString())
git clone --no-local --single-branch --branch $branch . $clean
Push-Location $clean
git rev-parse HEAD
npm ci
python -m pip install -r requirements.txt
npm run check
git status --short
npm start
```

Stop at a failed command. Confirm the SHA matches `$reviewed`, the tree stays clean, all imports resolve inside the checkout and the app works without a sibling repository. Inspect [localhost](http://localhost:3000), stop the server and run `Pop-Location`. Repeat against the actual GitHub branch after pushing by replacing the clone source `.` with the verified destination URL in a fresh directory.

## Open and inspect the preview

Proceed only for the authorized feature branch. Confirm the remote destination and clean tree again. Never push directly to `main`.

```powershell
if (!$branch -or $branch -eq 'main' -or (git rev-parse HEAD) -ne $reviewed) { throw 'Review the branch and revision' }
git push --set-upstream origin $branch
gh pr list --head $branch --base main --state all
```

Reuse an existing PR. If there is none, review the public title and description and run `gh pr create --base main --head $branch`. Use the PR number for the remaining steps.

```powershell
$pr = gh pr view $branch --json number --jq .number
gh pr view $pr --json url,baseRefName,headRefOid,reviewDecision,mergeStateStatus
gh pr checks $pr --watch
```

Compare the reviewed commit, current PR head, CI event revision and Vercel preview source. GitHub may test a synthetic merge commit. Check its parents against the base and reviewed head. Inspect the rendered branch README and open the immutable preview in the built-in browser. Require a fresh preview and affected checks after every fix.

- Test `/`, all `/work/{slug}` links from `config/facts.json`, direct reload, browser Back, proof links, theme persistence, copy success and failure, mail, CV and an unknown path returning 404.
- Follow `/about` to `/#about` and `/documents/cv/prince-owusu-cv.pdf` to the current PDF. Look for loops, missing assets and stale links.
- Check titles, descriptions, canonical URLs, structured data, favicon, social preview, sitemap and robots rules. Expect preview `X-Robots-Tag: noindex, nofollow` and blocked crawling. Production should be indexable with production-only canonical and sitemap URLs.
- Run the [mobile checks](../.agents/skills/portfolio-mobile/SKILL.md). Check Chromium, WebKit and Firefox where available. Compare mobile lab timings, layout shifts and interactions against a matching baseline. Record missing coverage and capture only public-facing evidence.
- Rehearse recovery away from production. Start the prior known-good revision and the candidate in separate clean checkouts on different ports using `npm start -- --port 3100` and `npm start -- --port 3200` after building each. Test the same paths before and after returning to the prior build. Record this as a local exercise. Check provider rollback eligibility separately.

## Merge and prove delivery

Verify all required checks and approvals, release authorization and the inspected preview. Resolve conflicts or changed revisions through another review. Do not bypass repository rules.

```powershell
gh pr checks $pr
gh pr view $pr --json headRefOid,reviewDecision,mergeStateStatus
gh pr merge $pr --merge --match-head-commit $reviewed
gh pr view $pr --json state,mergeCommit,url
```

If queued, wait for the merged state. Verify Vercel connects the intended production build to the resulting commit.

```powershell
$published = gh pr view $pr --json mergeCommit --jq .mergeCommit.oid
git fetch origin main
git rev-parse origin/main
gh run list --commit $published
gh api "repos/prince272/prince272/deployments?sha=$published" --jq '.[] | [.environment,.sha,.id]'
```

Check the run details, Vercel deployment record and domains directly. If `main` advanced, check both revisions before acting. Repeat the preview walkthrough signed out on HTTPS. Open the [GitHub profile](https://github.com/prince272) on phone and desktop in both themes. Verify the live PDF against the file in a clean checkout of the deployed revision.

```powershell
$facts = Get-Content config/facts.json -Raw -Encoding utf8 | ConvertFrom-Json
$download = Join-Path ([IO.Path]::GetTempPath()) (([guid]::NewGuid().ToString()) + '.pdf')
Invoke-WebRequest -Uri ($facts.url + $facts.cv) -OutFile $download
if ((Get-FileHash $download).Hash -ne (Get-FileHash ('public' + $facts.cv)).Hash) { throw 'Live CV differs' }
python scripts/check_cv.py --pdf $download
```

Prove automatic delivery with a meaningful low-risk content change through another reviewed PR. Confirm the visible update, new CI run, deployment source, live PDF and unchanged domains without manual deployment. Verify only the intended repository can deliver production.

## Roll back

If critical checks fail, pause further releases. Confirm the previous immutable production deployment still belongs to the same project and includes a working CV, contact route and assets. Inspect the recorded URL in Vercel. Use the project's rollback control or the following commands with the authenticated CLI and correct team scope. Never select a moving alias or an unverified preview.

```powershell
$goodUrl = Read-Host 'Previously verified immutable production deployment URL'
vercel inspect "$goodUrl"
```

After checking the project, revision, availability, domain impact and authorization, run `vercel rollback "$goodUrl"`. Inspect current domain assignments and retest signed out. If the operation times out, read the actual project state before retrying. Resolve the cause through a reviewed correction or revert PR. Check whether promotion is paused after rollback and restore normal Git delivery only for a verified revision. Repeat the automatic delivery proof.

## Maintain the six destinations

1. **Change public facts.** Edit `config/facts.json`. Give a project a stable unique slug, month, personal contribution, trade-off, result, links and [three cover exports](../.agents/skills/portfolio-imagery/SKILL.md). Check `/work/{slug}`, its skill milestone, custom demonstration and social preview. For a role use its official title and verified `YYYY-MM` dates. Leave an active role’s end null. Update engagement interests only when confirmed.
2. **Record education accurately.** Verify `education.program` and `school`. Keep `status` at `in_progress`, `awardedOn` and `credentialUrl` null. Leave `expectedOn` null unless confirmed. Only after verified conferral set `status` to `awarded`, record the actual `awardedOn` as `YYYY-MM-DD`, clear `expectedOn` and optionally include a public, approved HTTPS `credentialUrl`. Check the associate qualification independently. Keep simulated dates in tests.
3. **Regenerate and review.** The site and `scripts/cv.py` read the facts directly. `scripts/readme.mjs` selects featured projects by slug and uses its own introduction. Edit that selection for new highlights. For graduation, review whether to mention the degree there. Run `npm run cv`, `npm run readme` and `npm run check`. Review site copy, metadata, structured data, accessible links, extracted PDF text and rendered GitHub Markdown. Recheck static wording and image text separately. Release through the PR process above.
4. **Refresh external profiles separately.** Recheck LinkedIn headline, About, positions, skills, education, projects and Featured. Review Upwork title, overview, skills, employment, education and portfolio without off-platform contact information. Verify Turing’s CV import behavior first, then reconcile role, summary, employment, skills, projects and education. Keep rates, visibility and commitments unchanged unless independently authorized. Avoid duplicate entries or notifications.
5. **Confirm audience results.** Reopen each changed field and its audience preview, retest attachments and links, and record saved, visible, pending review or blocked for each service. Keep private evidence outside the project.
