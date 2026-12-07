<!-- Title: Conventional Commits, e.g. "feat(pay): add trust badge strip" -->

Closes #

## Summary

<!-- What changed and why, in a few sentences. -->

## Screenshots

<!-- Required for any UI change. Include a mobile screenshot for the pay app. Delete this section otherwise. -->

| Before | After |
| ------ | ----- |
|        |       |

## Commands run

- [ ] `pnpm lint`
- [ ] `pnpm typecheck`
- [ ] `pnpm test`
- [ ] `pnpm e2e` (if a full flow changed)

## Checklist

- [ ] One issue per PR, linked above
- [ ] Every new or changed screen handles loading, empty, error and permission-denied, with tests
- [ ] No secret keys requested, stored or logged; signing only through `packages/wallet`
- [ ] No business logic in components; amounts stay strings and use `@finance-os/utils`
- [ ] `packages/api-client/src/schema.ts` regenerated, not hand-edited (if the API changed)
- [ ] Shared components added to `packages/ui`, not duplicated in an app
- [ ] Pay app works on mobile; dashboard works down to tablet width
- [ ] Docs (README, BACKLOG) updated if behaviour or status changed

## Notes for reviewers

<!-- Assumptions, follow-ups, anything you're unsure about. -->
