# Prince Owusu’s portfolio

Read this file and any nearer instructions before making decisions. Check `git status --short --branch`, the current diff and recent commits. Preserve concurrent edits, unrelated files, authorship and license notices. Work from current `main` on a feature branch. Import only reviewed files. Keep archives, private records, original documents and credentials outside Git, including intermediate commits.

## Choose the right guide

Codex can discover these [project skills](https://developers.openai.com/codex/skills/) under `.agents/skills`. In a chat or editor without automatic discovery, open the relevant links before editing.

- [Evidence and writing](.agents/skills/portfolio-writing/SKILL.md) for facts, project narratives, the CV and hiring profiles.
- [Liquid Glass and motion](.agents/skills/portfolio-glass/SKILL.md) for controls, theme state and interaction feedback.
- [Accessible mobile design](.agents/skills/portfolio-mobile/SKILL.md) for navigation, detail pages and responsive checks.
- [Identity and imagery](.agents/skills/portfolio-imagery/SKILL.md) for the mark, portrait, previews and responsive exports.
- [Release verification](.agents/skills/portfolio-release/SKILL.md) for CI, Vercel previews, publication and recovery.

## Change the source

Use the shadcn [Rhea preset](https://ui.shadcn.com/create?preset=b27GcrRo) with Radix, Neutral base, theme and chart values, Inter and Lucide. Keep the interface neutral and the warm sunset and charcoal night coast, social artwork and project covers in full color. Use only real portraits and project captures. Preserve 44–48 px targets when adjusting control density.

- Edit public facts in `config/facts.json`. Preserve project slugs and the CV URL. Check each proof link signed out. Keep education in progress until official conferral.
- The Next.js App Router lives in `app/`. Reuse `components/`, the Inter typography and tokens in `app/globals.css`, Lucide icons, the Radix-based shadcn sheet and `next-themes`.
- Follow [performance and export checks](docs/performance.md) when changing fonts, imagery or client bundles. Use optimized exports in `public/images/`, the vector `public/mark.svg`, favicon and `public/social.jpg`. Every file under `public/` is accessible by URL.
- Keep `components/coast.ts` aligned with the 1500 × 600 day and night artwork. The phone crop starts at x=844 of the 1983 px master. After changing the crop, inspect the beacon and shoreline on phones and desktops. Use `components/motion.tsx` for motion preferences and visibility, `app/motion.css` for interaction feedback and `components/covers.css` for the real screenshot layers. Check pause, reduced motion and static posters on every project.
- Keep the root README focused on Prince. Update the generators in `scripts/` for changes to wording or layout. Regenerate affected outputs with `npm run cv` and `npm run readme`. Review the rendered PDF and Markdown before staging.

## Run and release

From the repository root use Node.js 24 with npm and an active Python environment. CI uses Python 3.13.

```sh
npm ci
python -m pip install -r requirements.txt
npm run dev
```

Open [localhost](http://localhost:3000). Stop the development server before `npm run check`, which runs lint, type generation and checking, tests, CV checks, a production build and verification. Use `npm start` for a local production preview.

Follow [the release guide](docs/release.md) for the clean checkout, PR and rollback procedure. Use `gh pr checks --watch` on the feature branch. Only merge a verified, authorized revision. Vercel Git integration publishes `main`. For an incident, inspect the recorded working deployment with `vercel inspect "$goodUrl"` before an authorized `vercel rollback "$goodUrl"`. Check the live result and record blockers privately.
