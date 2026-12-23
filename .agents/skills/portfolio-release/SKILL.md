---
name: portfolio-release
description: Verify a portfolio change from clean checkout through a GitHub pull request, Vercel preview, production delivery or rollback. Use for release readiness and deployment incidents.
---

# Match the revision to what readers see

1. Read [release and recovery](../../../docs/release.md). Recheck the working tree, remote, PR head, CI, app connections and current production deployment. Record the working rollback URL privately. Confirm release authorization separately from a request to review.
2. Review every outgoing commit for unintended files and credentials. Confirm checks run for content-only changes and previews cannot use production credentials. Test a clean clone using locked dependencies and `npm run check`.
3. Compare the PR head with the GitHub check and Vercel preview source. Exercise direct project links, Back, themes, proof links, contact, the PDF and the 404 in the actual preview. Verify no indexing of previews. Recheck the latest head before merging.
4. Prefer a comparison of the deployed revision, downloaded PDF digest and visible project copy. Reject “the build was green” as proof of publication. Match the production deployment to the resulting main commit and test signed out.
5. On failure preserve the current good deployment or restore the verified prior one. Reconcile source through a reviewed fix. After an uncertain network response read the actual remote state before retrying.

Finish when evidence covers the requested stage, including URLs, revisions, checks, audience views and rollback status. Keep any missing access or unverified stage open.
