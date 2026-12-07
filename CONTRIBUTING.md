# Contributing to finance-os-app

Thanks for helping build Stellar Finance OS. This guide covers everything you need to go from a fresh clone to a merged
pull request. If anything here is unclear or out of date, opening a PR to fix it is a great first contribution.

By taking part you agree to follow our [Code of Conduct](./CODE_OF_CONDUCT.md).

## Before you start

1. Read the [README](./README.md) — at least _Quick start_, _Architecture_ and _Conventions_.
2. Read [`AGENTS.md`](./AGENTS.md). Its rules apply to humans too, and reviewers check every PR against them.
3. Found a security problem? **Don't open an issue** — follow [`SECURITY.md`](./SECURITY.md).

## Stellar Wave

This repo takes part in the **Stellar Wave** program on [Drips](https://www.drips.network/). Issues labelled
`Stellar Wave` are open to contributors during each Wave.

- Comment on the issue to ask for it and wait until a maintainer assigns it to you before you start.
- Work on **one issue at a time**. Finish or release it before asking for another.
- If you can't continue, say so on the issue so someone else can pick it up. Issues with no activity for 7 days may be
  reassigned.
- Wave rewards follow the issue's complexity, not the number of commits or lines changed. Please don't split work
  into artificial commits or PRs.

## Set up

Requirements: Node 22+ (`.nvmrc` pins 24) and pnpm 12.

```bash
git clone https://github.com/Stellar-Finance-OS/Stellar-Finance-OS-App.git
cd Stellar-Finance-OS-App
pnpm install
cp .env.example .env
pnpm dev     # dashboard → http://localhost:5173 · pay → http://localhost:5174
```

Everything runs on the in-browser mock API, so you need no backend and no wallet. Log in as `ada@acme.test` /
`password` (other roles are listed in the README).

Make sure the checks pass **before** you change anything, so you know any failure later is yours:

```bash
pnpm lint && pnpm typecheck && pnpm test
```

## Picking an issue

- Open work is in [`BACKLOG.md`](./BACKLOG.md) and on GitHub issues. `good first issue` is a good place to start.
- Comment on the issue before starting so two people don't build the same thing.
- If you want to work on something that has no issue, open one first and describe what you plan to do. PRs without an
  agreed issue may be closed.

## Making a change

### Where code goes

| Change                        | Location                                                                               |
| ----------------------------- | -------------------------------------------------------------------------------------- |
| A dashboard screen            | `apps/dashboard/src/routes/` + a `*.test.tsx` next to it                               |
| Its building blocks           | `apps/dashboard/src/features/<domain>/`                                                |
| A pay-page screen             | `apps/pay/src/routes/`                                                                 |
| A reusable component          | `packages/ui/src/components/` (`pnpm dlx shadcn@latest add <name>` from `packages/ui`) |
| Design tokens / dark mode     | `packages/ui/src/styles/globals.css`                                                   |
| An API hook                   | `packages/api-client/src/hooks/`                                                       |
| Wallet connect / sign         | `packages/wallet/src/`                                                                 |
| Money, dates, address helpers | `packages/utils/src/`                                                                  |

### Adding or changing an endpoint

1. Change the backend spec — or, until the backend publishes one, `packages/api-client/openapi.seed.json`.
2. Run `pnpm api:generate --seed`. **Never edit `packages/api-client/src/schema.ts` by hand.**
3. Add or update the hook in `packages/api-client/src/hooks/` and its query keys in `keys.ts`.
4. Add a mock handler in `packages/api-client/src/mocks/handlers/` and fixtures in `db.ts`.
5. Commit the regenerated `schema.ts` together with the spec change.

### Rules reviewers check

1. **No secret keys.** Never request, store or handle a Stellar secret key. Signing goes through `packages/wallet` only.
2. **No business logic in components.** No payment matching, no approval-threshold maths. Display what the API returns.
3. **Amounts are strings.** Use `formatAmount` and friends from `@finance-os/utils`. Never `parseFloat` or `Number()` an
   amount.
4. **Shared components live in `packages/ui`.** Apps import them; they never copy them.
5. **Four states on every screen:** loading, empty, error and permission-denied. Use `QueryView`.
6. **Responsive:** the pay app is mobile-first; the dashboard works down to tablet width.
7. **Role-based UI** hides or disables actions with `<Can>` / `usePermission()`. It is UX only — the backend enforces
   permissions.
8. **Plain language** for a non-crypto audience; asset code next to every amount; truncated addresses with copy and an
   explorer link.

### Tests

- Every new screen or behaviour needs tests. App tests use `renderApp(path, { as: '<role>' })` or `renderPay(path)`
  against the MSW mock backend.
- Cover the loading, empty, error and denied states, and the role that should _not_ see an action.
- Use `createFakeWalletClient()` from `@finance-os/wallet/testing` instead of a real wallet.
- Prefer role and label queries (`getByRole`, `getByLabelText`) over test IDs.
- For changes to a full flow (invoice-to-paid, request-to-settled), run `pnpm e2e` as well.

## Branches, commits and pull requests

**Branch names:** `feat/<issue>-short-name`, `fix/<issue>-short-name`, `docs/…`, `test/…`, `chore/…` — for example
`feat/42-trust-badge-strip`.

**Commits** follow [Conventional Commits](https://www.conventionalcommits.org):

```
<type>(<scope>): <summary in the imperative, lower case, no full stop>
```

- Types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.
- Scopes: `dashboard`, `pay`, `api-client`, `ui`, `wallet`, `utils`, `e2e`, `ci`, `deps`, `eslint`, `github`, `readme`, `contributing`, `backlog`, `issues` — or
  leave it out.
- Examples: `feat(pay): add trust badge strip`, `fix(wallet): block signing on network mismatch`.
- Each commit should be one meaningful, self-contained step that still builds.
- `pnpm install` sets up Husky git hooks: `commit-msg` checks the message with commitlint and `pre-commit` rejects
  leftover conflict markers (`pnpm check:conflicts`). CI runs the same checks, so please don't skip them with
  `--no-verify`.

**Pull requests:**

- One issue per PR. Link it with `Closes #<number>`.
- Keep the branch up to date with `main` and resolve conflicts yourself. Never commit conflict markers.
- Fill in the PR template: summary, commands you ran, and **before/after screenshots** for any UI change (include a
  mobile screenshot for the pay app).
- Run `pnpm lint && pnpm typecheck && pnpm test` locally before asking for review.
- Maintainers merge only when CI is green and at least one maintainer has approved. Changes to `.github/`,
  `packages/wallet` or `packages/api-client` need a code owner's review.

## Reporting bugs and asking for features

Use the GitHub issue templates. For bugs, include steps to reproduce against the mock API, what you expected and what
happened, and screenshots or console output. Questions are welcome as issues too.

## License

By contributing you agree that your contributions are licensed under the [Apache License 2.0](./LICENSE).
