# Backlog

Open work for finance-os-app. Done work moves to [`ISSUES.md`](./ISSUES.md).

Want to pick something up? Read [`CONTRIBUTING.md`](./CONTRIBUTING.md), then comment on the GitHub issue (or open one
for items that don't have an issue yet) and wait to be assigned. Priorities: **P0** blocks a pilot · **P1** needed
before pilot · **P2** important, not blocking.

## Open GitHub issues

| #                                                                             | Priority | Area               | Title                                                                |
| ----------------------------------------------------------------------------- | -------- | ------------------ | -------------------------------------------------------------------- |
| [#6](https://github.com/Stellar-Finance-OS/Stellar-Finance-OS-App/issues/6)   | P1       | wallet, ux         | Restore wallet connection on reload and react to wallet changes      |
| [#7](https://github.com/Stellar-Finance-OS/Stellar-Finance-OS-App/issues/7)   | P1       | auth, security, ux | Harden the session lifecycle: expiry notice and cross-tab sync       |
| [#8](https://github.com/Stellar-Finance-OS/Stellar-Finance-OS-App/issues/8)   | P2       | performance, ci    | Route-level code splitting and bundle-size budgets                   |
| [#9](https://github.com/Stellar-Finance-OS/Stellar-Finance-OS-App/issues/9)   | P2       | accessibility, ui  | Automated accessibility checks and WCAG 2.2 AA fixes                 |
| [#10](https://github.com/Stellar-Finance-OS/Stellar-Finance-OS-App/issues/10) | P2       | config, ci, api    | Validate configuration at startup and catch API contract drift in CI |

In short:

- **#6** — `WalletProvider` forgets the wallet on reload and doesn't notice account or network switches. Persist the
  wallet ID (never a key), reconnect silently, expose `networkStatus`, and warn before the user reviews a payment.
- **#7** — a `401` drops the user on `/login` with no explanation and loses unsaved forms; sign-out and org switches
  don't sync across tabs; no idle timeout.
- **#8** — every dashboard screen is imported eagerly. Lazy routes, prefetch on hover, and size budgets in CI (pay entry
  must not include stellar-sdk).
- **#9** — add `eslint-plugin-jsx-a11y`, `vitest-axe` in route tests and axe in Playwright; live regions on the pay page;
  focus management in Sign & send.
- **#10** — Zod-validated env with cross-field network checks that fail the production build; CI check that `schema.ts`
  matches `openapi.seed.json`.

## Trust Ladder (build order 15–18)

Planned screens are described in the README's [Trust Ladder screens](./README.md#trust-ladder-screens). The backend
computes levels and badges; the app only displays them. These have no GitHub issues yet — open one before starting.

| Task | What                                                                                                                                                                                                                                    | Done when                                        | Depends on |
| ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ | ---------- |
| 15   | Add `GET /onboarding`, `GET /badges`, `GET PATCH /trust-profile`, `GET /public/trust/{slug}` to `openapi.seed.json`; regenerate; hooks in `packages/api-client/src/hooks/trust.ts`; MSW handlers with fixtures for an org at each level | Hooks return mock onboarding, badges and profile | —          |
| 16   | Onboarding checklist widget on `/` (`features/onboarding/onboarding-checklist.tsx`)                                                                                                                                                     | Steps tick as mock data changes; dismissible     | 15         |
| 17   | `/trust` page and `/settings/trust-profile` (owners and admins only)                                                                                                                                                                    | Level, badges, progress and public toggle work   | 15         |
| 18   | Pay app: badge strip on `/i/:token` and public profile at `/t/:slug`                                                                                                                                                                    | Private profile shows "not found"; E2E covers it | 15, 17     |

Rules: never offer a "claim" button; describe each badge in one plain sentence; never show raw amounts or counterparties.

## Real backend and testnet (build order 14)

| Item                                                                                       | Blocked on                                       |
| ------------------------------------------------------------------------------------------ | ------------------------------------------------ |
| Point both apps at the real backend (`VITE_ENABLE_MOCKS=false`) and fix any contract drift | Backend routes in finance-os-api                 |
| Invoice flips to **Paid** after a _real_ testnet payment                                   | Backend indexer                                  |
| Verify **Sign & send** with a real Freighter wallet on testnet (task 4)                    | Nothing — needs someone with Freighter to try it |
| Test the SEP-7 QR flow with the wallets pilot clients actually use                         | List of pilot wallets                            |

## Repository chores

| Item                                                                         | Notes                                        |
| ---------------------------------------------------------------------------- | -------------------------------------------- |
| Add the Figma / design link to the README                                    | Needs the link from the design owner         |
| Fix turbo warning "no output files found" for `test` tasks                   | Set `outputs: []` for `test` in `turbo.json` |
| Silence the Vitest isolate hint or set `isolate: false` where tests allow it | Dashboard tests would run ~20 s faster       |
