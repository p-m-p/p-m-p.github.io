---
name: publish-post
description:
  Steps for publishing a post on this blog. Use when asked to publish a post or
  take one out of draft.
---

# Publishing a post

A push to `main` deploys the site, and a future `date` doesn't hold a post back.
Only publish when the author asks, and on the day it should go live.

1. Remove `draft: true` and set `date` to today.
2. Check that links to other posts don't point to drafts, which return a 404.
3. Run the checks that CI runs:

   ```sh
   pnpm run lint
   pnpm run format:check
   pnpm test
   vale --no-global --minAlertLevel=error blog
   ```

4. Build into a temporary directory and check that the post is in it. Don't use
   `pnpm run build`, which breaks a running dev server.

   ```sh
   pnpm exec eleventy --output=<temporary directory>
   ```

5. Run `git pull --ff-only`, commit only the post's files, and push.
6. Wait for the CI workflow to pass, then check the post on the live site.
7. Pull again for the social card, which CI generates and commits. Look at it,
   as a long title can overflow the card. Don't generate it locally.
