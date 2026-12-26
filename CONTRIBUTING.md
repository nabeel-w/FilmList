# Contributing

`main` only accepts pull requests, and a pull request can merge once every check is green.

1. Install [pnpm](https://pnpm.io/installation) and run `pnpm install`. This also provides the right Node.js version for the project scripts.
2. Create a branch and make your change.
3. Run `pnpm changeset` to describe the change and choose the version bump. If there is nothing to release, such as a docs-only change, run `pnpm changeset --empty`.
4. Check your work:

   ```bash
   pnpm lint && pnpm format:check && pnpm knip
   pnpm typecheck
   pnpm test
   pnpm build
   ```

5. Open a pull request that links the issue it closes.

## Releases

Nothing is pushed to `main` directly, including releases:

1. When a pull request with a changeset merges, a workflow opens or updates the **Release the next version** pull request. It bumps the version in `package.json` and writes `CHANGELOG.md`.
2. Merging that pull request creates the `vX.Y.Z` tag and a GitHub release with the same notes.
