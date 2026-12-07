# Stellar Finance OS — App (`finance-os-app`)

[![CI](https://github.com/Stellar-Finance-OS/finance-os-app/actions/workflows/ci.yml/badge.svg)](https://github.com/Stellar-Finance-OS/finance-os-app/actions/workflows/ci.yml)
![license: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-blue)
![network: testnet only](https://img.shields.io/badge/network-testnet%20only-orange)
![runs on mock API](<https://img.shields.io/badge/dev-mock%20API%20(MSW)-8A2BE2>)

**Dashboard, public pay page and public trust profiles for Stellar Finance OS** — the frontend for a
treasury and invoicing platform for businesses that get paid in stablecoins on Stellar.

> **Status: working against a mock API, testnet only.** Every dashboard and pay-page flow runs end to
> end in the browser with no backend. Wiring to the real backend and the **Trust Ladder** screens are
> next — see [Build order](#build-order).

- 🗂️ **Open work:** [`BACKLOG.md`](./BACKLOG.md) · **Done work:** [`ISSUES.md`](./ISSUES.md)
- 🤝 **Contributing:** [`CONTRIBUTING.md`](./CONTRIBUTING.md) — start with [First 30 minutes](#first-30-minutes)
- 🔒 **Security:** [`SECURITY.md`](./SECURITY.md) · 🤖 **AI agents:** [`AGENTS.md`](./AGENTS.md)

**Part of a three-repo system:**

| Repo                                                                                               | Role                                                                           |
| -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| **finance-os-app** (this repo)                                                                     | Dashboard, public pay page, public trust profiles                              |
| [finance-os-api](https://github.com/Stellar-Finance-OS/finance-os-api)                             | API, indexer, worker, badge engine                                             |
| [Stellar-Finance-OS-Contracts](https://github.com/Stellar-Finance-OS/Stellar-Finance-OS-Contracts) | Soroban contracts: `approval-vault`, `invoice-registry`, `reputation-registry` |

Two apps share four packages:

- **Dashboard** (`apps/dashboard`) — where a business's team manages invoices, clients, vendors, approvals, treasury,
  reconciliation, settings and its **Trust Ladder** progress.
- **Pay** (`apps/pay`) — a small public page a business's client opens to pay an invoice in USDC on Stellar. It also
  hosts opt-in **public trust profiles** (`/t/:slug`).

The web app holds **no business logic** beyond display and form validation. All data comes from the backend API. The only
Stellar action that happens here is **signing**: the user's wallet signs transactions — built by the backend for outgoing
payments, or built in the browser when a client pays an invoice.

## Contents

1. [Status](#status)
2. [Quick start](#quick-start)
3. [Configuration](#configuration)
4. [Repository layout](#repository-layout)
5. [Architecture](#architecture)
6. [Dashboard app](#dashboard-app)
7. [Pay app](#pay-app)
8. [Packages](#packages)
9. [Mock API](#mock-api)
10. [Testing & CI](#testing--ci)
11. [Conventions](#conventions)
12. [Build order](#build-order)
13. [Tech stack](#tech-stack)
14. [Trust Ladder screens](#trust-ladder-screens)
15. [Contributing](#contributing)
16. [Repository standards](#repository-standards)
17. [License](#license)

## Status

Build-order tasks 1–12 are implemented and run end to end against an **in-memory mock API** (MSW). The real backend is not
wired up yet — `packages/api-client/openapi.seed.json` is the API contract the frontend expects the backend to serve.

| Works today (against the mock API)                                    | Still to do                                               |
| --------------------------------------------------------------------- | --------------------------------------------------------- |
| Login / register, org switcher, role-based UI                         | Point at the real backend                                 |
| Clients and invoices: create, send, void, pay link                    | Verify real Freighter signing on testnet                  |
| Pay page: wallet pay, SEP-7 QR, live "Paid ✓" status                  | "Paid" after a _real_ payment needs the backend indexer   |
| Vendors, payment requests, multi-approver approvals                   | —                                                         |
| Sign & send outgoing payments                                         | Route-level code splitting for the dashboard bundle       |
| Transactions + manual match, dashboard, reports, CSV export, settings | Trust Ladder: checklist, badges, public profile (planned) |

## Quick start

Requires Node 22+ (`.nvmrc` pins 24) and pnpm 12.

```bash
pnpm install
cp .env.example .env     # mocks are on by default
pnpm dev                 # dashboard → http://localhost:5173 · pay → http://localhost:5174
```

With `VITE_ENABLE_MOCKS=true` the whole API is served in the browser by MSW — no backend needed. Log in with any of these
(password `password`):

| Email                            | Role                                                        |
| -------------------------------- | ----------------------------------------------------------- |
| `ada@acme.test`                  | Owner (also Admin of a second org, to try the org switcher) |
| `ben@acme.test`, `eze@acme.test` | Approver                                                    |
| `chi@acme.test`                  | Accountant                                                  |
| `dee@acme.test`                  | Viewer                                                      |

Public pay pages: `http://localhost:5174/i/pub_1001` (unpaid), `/i/pub_1006` (partially paid), `/i/pub_1003` (paid).

### Scripts

| Command                | What it does                                                                                     |
| ---------------------- | ------------------------------------------------------------------------------------------------ |
| `pnpm dev`             | Run both apps (Turborepo)                                                                        |
| `pnpm build`           | Typecheck and build both apps to `apps/*/dist`                                                   |
| `pnpm lint`            | ESLint across the workspace                                                                      |
| `pnpm typecheck`       | `tsc --noEmit` in every package                                                                  |
| `pnpm test`            | Vitest in every package                                                                          |
| `pnpm e2e`             | Playwright end-to-end specs (Chromium + mobile WebKit); needs no backend                         |
| `pnpm e2e:ui`          | Same specs in Playwright's interactive UI mode                                                   |
| `pnpm format`          | Prettier                                                                                         |
| `pnpm api:generate`    | Regenerate `packages/api-client/src/schema.ts` from the backend (`--seed` to use the local spec) |
| `pnpm check:conflicts` | Fail if any tracked file still has git conflict markers (also runs in CI and before each commit) |

## Configuration

Both apps read one `.env` at the **repo root** (`envDir: '../..'` in each `vite.config.ts`). Copy `.env.example`.

| Variable               | Default                    | Used by   | Purpose                                                                      |
| ---------------------- | -------------------------- | --------- | ---------------------------------------------------------------------------- |
| `VITE_API_URL`         | `http://localhost:3000/v1` | both      | Backend base URL (also the base the mocks answer on)                         |
| `VITE_STELLAR_NETWORK` | `testnet`                  | both      | `testnet` or `mainnet`; must match the backend. Drives wallet network checks |
| `VITE_EXPLORER_URL`    | stellar.expert testnet     | both      | "View on explorer" links                                                     |
| `VITE_PAY_APP_URL`     | `http://localhost:5174`    | dashboard | Base of invoice pay links (`/i/:publicToken`)                                |
| `VITE_HORIZON_URL`     | Horizon testnet            | pay       | Where the pay page loads the payer's account and submits their payment       |
| `VITE_ENABLE_MOCKS`    | `true`                     | both      | Dev only: serve the API from MSW. Ignored in production builds               |

## Repository layout

```
finance-os-app/
├── apps/
│   ├── dashboard/src/
│   │   ├── auth/          # session store, AuthProvider, route guards, role → permission matrix
│   │   ├── components/    # app-level pieces: QueryView, Can, OrgSwitcher, UserMenu, NetworkBadge
│   │   ├── features/      # per-domain building blocks (invoices, payments, approvals, transactions, …; planned: onboarding/, trust/)
│   │   ├── layouts/       # sidebar app shell, auth layout, nav items
│   │   ├── routes/        # one file per screen (+ settings/ sub-pages), each with a *.test.tsx
│   │   ├── test/          # renderApp() + MSW node server for tests
│   │   ├── router.tsx     # route table and guards
│   │   ├── providers.tsx  # API client, TanStack Query, auth, wallet
│   │   └── mocks.ts       # starts MSW in dev when VITE_ENABLE_MOCKS=true
│   └── pay/src/
│       ├── components/    # invoice summary, connect-wallet pay, pay-from-any-wallet (QR), paid banner
│       ├── lib/           # SEP-7 URI builder, lazy Horizon client
│       ├── routes/        # /i/:publicToken, the missing-link fallback; planned: /t/:slug trust profile
│       └── test/          # renderPay() + MSW node server
├── packages/
│   ├── api-client/        # generated schema, typed client, TanStack Query hooks, MSW mocks
│   ├── ui/                # shadcn-style components, charts, DataTable, Tailwind v4 tokens
│   ├── wallet/            # Stellar Wallets Kit wrapper, network/signer checks, client-side payment builder
│   └── utils/             # money (big.js), dates, address display, Stellar format checks
├── scripts/               # repo tooling, e.g. check-conflict-markers.mjs
├── .github/               # CI, CodeQL, Dependabot, CODEOWNERS, issue and PR templates
├── .husky/                # git hooks: commitlint (commit-msg), conflict-marker check (pre-commit)
├── turbo.json · pnpm-workspace.yaml · tsconfig.base.json · eslint.config.js · commitlint.config.js
├── .env.example
├── BACKLOG.md · ISSUES.md # open work · done work
├── CONTRIBUTING.md · CODE_OF_CONDUCT.md · SECURITY.md · LICENSE
└── AGENTS.md              # rules for AI assistants working in this repo
```

Internal packages are consumed as TypeScript source (their `exports` point at `src/`), so there is no package build step.

## Architecture

### Data flow

```
Screen (routes/*.tsx)
  │  renders loading · empty · error · denied via QueryView
  ▼
Hook (@finance-os/api-client/hooks)  ──►  TanStack Query cache
  │
  ▼
openapi-fetch client  ──  Authorization: Bearer <token>, X-Org-Id  ──►  Backend API (or MSW mock)
```

- Screens never call `fetch`. They use hooks from `@finance-os/api-client` (`useInvoices`, `useApprovePaymentRequest`, …),
  which call the typed `openapi-fetch` client and throw `ApiError` (with `status`) on failure.
- Mutations invalidate the right queries through the shared `keys` object, so lists and details stay in sync.
- `QueryView` (`apps/dashboard/src/components/query-view.tsx`) renders the four required states: loading, empty, error
  (with retry), permission denied (403), plus not found (404).

### Auth and organizations

- `auth/session-store.ts` keeps `{ token, orgId }` in `localStorage` (only the API token — never a Stellar key).
- The API client sends `Authorization: Bearer <token>` and `X-Org-Id: <orgId>`; a 401 clears the session.
- `AuthProvider` loads `/me` (user + memberships). The active membership's role drives the UI.
- `RequireAuth` / `RedirectIfAuthenticated` guard routes and return users to the page they were heading to after login.
- Switching org resets cached queries so data from the previous org never flashes on screen.

### Role-based UI

`auth/permissions.ts` maps `owner | admin | approver | accountant | viewer` to permissions such as `invoices:write`,
`payments:submit` or `settings:manage`. Use `<Can permission="…">` or `usePermission()` to hide or disable controls.
**This is UX only — the backend enforces permissions.** Per-record rights the server decides (e.g. whether _you_ may approve
a request) come from the API as `canApprove` / `canSubmit`.

### Outgoing payments (dashboard)

```
approved PaymentRequest → "Sign & send"
  → POST /payment-requests/:id/build-tx      backend returns unsigned XDR + readable summary
  → show summary (to, amount, memo, from, fee) — the user reads it before the wallet opens
  → wallet.signTransaction(xdr, { expectedSigner: treasuryAddress })
       blocks on network mismatch, or if the connected wallet isn't the paying treasury account
  → POST /payment-requests/:id/submit { signedXdr }
  → poll the request until settled | failed
```

Code: `features/payments/use-sign-and-send.ts`, `sign-and-send-panel.tsx`.

### Paying an invoice (pay app)

```
"Connect wallet & pay"
  → wallet connect → load payer account from Horizon → build payment to the invoice's muxed (M-) address
  → show summary → payer signs → submit to Horizon
  → page keeps polling GET /public/invoices/:token and flips to "Paid ✓" when the backend matches the payment
```

Or **pay from any wallet**: a SEP-7 `web+stellar:pay` QR code plus copyable address, memo and amount due, with the warning
_"If you pay to the G-address, you must include this memo or your payment can't be matched."_

Code: `apps/pay/src/components/use-wallet-payment.ts`, `connect-wallet-pay.tsx`, `pay-from-any-wallet.tsx`.
stellar-sdk is loaded lazily (`lib/horizon.ts`) so the page stays light for first-time visitors on mobile.

## Dashboard app

`apps/dashboard` · Vite + React · port 5173 · works down to tablet width (navigation moves into a drawer below `lg`).

| Route                                                           | Screen (`src/routes/…`)      | What it does                                                                                                      |
| --------------------------------------------------------------- | ---------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `/login`, `/register`                                           | `login.tsx`, `register.tsx`  | Email/password; sign-up creates the organization                                                                  |
| `/`                                                             | `home.tsx`                   | Open & overdue invoices, pending approvals, unmatched payments, 30-day cash-flow chart, treasury balances         |
| `/invoices`                                                     | `invoices.tsx`               | Status filter (`?status=`), sortable table, quick actions: send, void, copy pay link                              |
| `/invoices/new`, `/invoices/:id/edit`                           | `invoice-editor.tsx`         | Client, currency, due date, line items with live estimated total; drafts only for edit                            |
| `/invoices/:id`                                                 | `invoice-detail.tsx`         | Summary, line items, pay link, payment reference (muxed address + memo), payments received                        |
| `/clients`                                                      | `clients.tsx`                | Client records and linked sender addresses                                                                        |
| `/vendors`                                                      | `vendors.tsx`                | Payout address and required memo (validated per memo type)                                                        |
| `/payments/outgoing`                                            | `payments-outgoing.tsx`      | Payment requests; `?request=<id>` opens the drawer with approvals and **Sign & send**                             |
| `/approvals`                                                    | `approvals.tsx`              | Requests awaiting _your_ approval; approve or reject (reason required)                                            |
| `/transactions`                                                 | `transactions.tsx`           | All payments in and out; `?filter=unmatched`; **Match** drawer links a payment to an invoice                      |
| `/reports`                                                      | `reports.tsx`                | Date range (`?from=&to=`), totals, money in/out and balance charts                                                |
| `/exports`                                                      | `exports.tsx`                | Reconciliation CSV download for a date range                                                                      |
| `/settings` (+ `/members`, `/treasury`, `/policies`, `/wallet`) | `settings/*.tsx`             | Org profile, members & roles, treasury accounts, approval policies, linked wallet                                 |
| `/trust` _(planned)_                                            | `trust.tsx`                  | Trust Ladder level, earned badges, progress to the next level — see [Trust Ladder screens](#trust-ladder-screens) |
| `/settings/trust-profile` _(planned)_                           | `settings/trust-profile.tsx` | Public profile on/off, slug, preview                                                                              |

## Pay app

`apps/pay` · Vite + React · port 5174 · mobile-first, `noindex`.

| Route                  | Shows                                                                                                                                                                                                                                                                                           |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/i/:publicToken`      | Business name, invoice number, line items, amount, due date, status; then **Connect wallet & pay** and **Pay from any wallet** (QR + copy buttons). Partially paid invoices ask only for the amount still due. Paid / void / draft invoices show the matching state instead of payment options. |
| `/t/:slug` _(planned)_ | Public trust profile: business name, Trust Ladder level, active badges with links to their on-chain attestations. Only for orgs that opted in; otherwise the same "not found" page as a bad link.                                                                                               |
| anything else          | "Invoice link needed"                                                                                                                                                                                                                                                                           |

The invoice is polled every 5 s until it is paid or void.

> ⚠️ SEP-7 QR support varies by wallet. Test the QR flow with the wallets your pilot businesses' clients actually use.

## Packages

### `@finance-os/api-client` — the contract with the backend

| Path                | Contents                                                                                                                                                                |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `openapi.seed.json` | The API the frontend expects, until the backend publishes its own `/openapi.json`                                                                                       |
| `src/schema.ts`     | **Generated** by `openapi-typescript`. Never edit by hand                                                                                                               |
| `src/types.ts`      | Friendly aliases (`Invoice`, `PaymentRequest`, `Role`, …) over the generated schema                                                                                     |
| `src/client.ts`     | `createApiClient({ baseUrl, getToken, getOrgId, onUnauthorized })` on `openapi-fetch`                                                                                   |
| `src/errors.ts`     | `ApiError` (`status`, `isForbidden`, `isNotFound`) and `unwrap()`                                                                                                       |
| `src/hooks/`        | TanStack Query hooks per resource: auth, clients, invoices, vendors, treasury, payment-requests, approvals, transactions, reports, settings; `keys.ts` holds query keys |
| `src/mocks/`        | MSW mock backend (see [Mock API](#mock-api)); exported as `./mocks` and `./mocks/browser`                                                                               |

```bash
pnpm api:generate          # fetch $API_URL (or VITE_API_URL)/openapi.json → src/schema.ts
pnpm api:generate --seed   # generate from openapi.seed.json instead
```

Commit the generated file so builds don't need a running backend. If the UI needs a field the API doesn't have, **change the
backend (or the seed spec) and regenerate** — e.g. `PublicInvoice.amountDue` is computed by the server, not the UI.

<details>
<summary>Endpoints in the seed spec</summary>

| Area         | Endpoints                                                                                                                                                 |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Auth         | `POST /auth/login` · `POST /auth/register` · `POST /auth/logout` · `GET /me`                                                                              |
| Clients      | `GET POST /clients` · `GET PATCH /clients/{id}`                                                                                                           |
| Invoices     | `GET POST /invoices` · `GET PATCH /invoices/{id}` · `POST /invoices/{id}/send` · `POST /invoices/{id}/void`                                               |
| Public       | `GET /public/invoices/{publicToken}`                                                                                                                      |
| Vendors      | `GET POST /vendors` · `PATCH /vendors/{id}`                                                                                                               |
| Treasury     | `GET POST /treasury-accounts`                                                                                                                             |
| Payments     | `GET POST /payment-requests` · `GET /payment-requests/{id}` · `POST …/approve` · `POST …/reject` · `POST …/build-tx` · `POST …/submit` · `GET /approvals` |
| Transactions | `GET /transactions?matchStatus=` · `POST /transactions/{id}/match`                                                                                        |
| Reporting    | `GET /dashboard/summary` · `GET /reports/treasury?from&to` · `GET /exports/reconciliation?from&to` (text/csv)                                             |
| Settings     | `GET PATCH /org` · `GET POST /members` · `PATCH DELETE /members/{id}` · `GET POST /approval-policies` · `PATCH DELETE /approval-policies/{id}`            |

All org-scoped requests carry `Authorization: Bearer …` and `X-Org-Id`.
</details>

### `@finance-os/ui` — shared components and design tokens

shadcn/ui-style components on Radix + Tailwind v4. Apps import them; they never duplicate them.

| Group             | Components                                                                                                                             |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Basics            | `Button`, `Card`, `Input`, `Textarea`, `NativeSelect`, `Label`, `Field`, `Separator`, `Skeleton`, `Spinner`                            |
| Overlays          | `Dialog`, `Sheet` (drawer), `DropdownMenu`                                                                                             |
| Feedback & states | `Alert`, `EmptyState`, `PageHeader`                                                                                                    |
| Finance display   | `Amount`, `Address` (truncate + copy + explorer link), `CopyButton`, `StatusBadge` (invoices), `PaymentStatusBadge`, `DescriptionList` |
| Data              | `Table` primitives, `DataTable` (sortable, TanStack Table v9)                                                                          |
| Charts            | `CashflowChart`, `BalanceChart`, `ChartTable` (table view), `ChartTooltipCard` (Recharts)                                              |

`src/styles/globals.css` is the Tailwind preset: neutral palette, one teal-blue accent, status colors, two chart series colors
(validated for colour-blind separation and contrast) and a `.dark` variant. Apps include it with
`@import '@finance-os/ui/globals.css';`. Add new shadcn components from `packages/ui` with `pnpm dlx shadcn@latest add <name>`.

### `@finance-os/wallet` — connect and sign

| Export                                                               | Purpose                                                                                                                      |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `WalletProvider`, `useWallet()`                                      | `connect`, `disconnect`, `signTransaction(xdr, { expectedSigner })`; checks the network before every signature               |
| `WalletCheckError`                                                   | `not-connected` · `network-mismatch` · `wrong-account`, with a plain-language message                                        |
| `createWalletClient(network)`                                        | Lazy wrapper around `@creit.tech/stellar-wallets-kit` (Freighter, xBull, Lobstr, …)                                          |
| `checkNetwork`, `checkSigner`, `parseNetwork`, `NETWORK_PASSPHRASES` | Pure helpers                                                                                                                 |
| `describeWalletError`                                                | Turns wallet errors ("User declined") into plain language                                                                    |
| `@finance-os/wallet/payment`                                         | `createHorizon(url)` and `buildPaymentTransaction()` for client-side invoice payments (pulls in stellar-sdk — import lazily) |
| `@finance-os/wallet/testing`                                         | `createFakeWalletClient()` for tests                                                                                         |

This package never sees a secret key.

### `@finance-os/utils`

| Module       | Functions                                                                                                                                             |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `money.ts`   | `formatAmount("5000", "USDC")` → `5,000.00 USDC`, `formatDecimal`, `isValidAmount`, `multiplyDecimals`, `sumDecimals` — all on `big.js`, never floats |
| `date.ts`    | `formatDate`, `formatRelative`, `daysOverdue` (local timezone)                                                                                        |
| `address.ts` | `truncateAddress` (`GABC…WXYZ`), `explorerUrl`                                                                                                        |
| `stellar.ts` | `isStellarAccountId`, `isMuxedAddress`, `isValidMemo` (form validation only — the backend is authoritative)                                           |

## Mock API

`packages/api-client/src/mocks` is an in-memory stand-in for the backend, used by `pnpm dev` (browser service
worker) and by every app test (`msw/node`).

| File                      | Role                                                                                                                                                                                               |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `db.ts`                   | `createDb()` — fixtures: 5 users across 2 orgs, 3 clients, 6 invoices in every status, 3 vendors, 2 treasury accounts, 5 payment requests, matched and unmatched transactions, 2 approval policies |
| `constants.ts`            | Valid (unfunded) testnet addresses and precomputed muxed addresses; Circle's testnet USDC issuer                                                                                                   |
| `context.ts`, `policy.ts` | Token auth, `X-Org-Id`, server-side role checks and approval-policy rules — so the UI's permission states are exercised realistically                                                              |
| `handlers/*.ts`           | One file per resource                                                                                                                                                                              |
| `series.ts`               | Deterministic cash-flow history for charts                                                                                                                                                         |
| `browser.ts`              | `startMockWorker(baseUrl)` used by each app's `src/mocks.ts`                                                                                                                                       |

Behaviour worth knowing: payments of 5,000 USDC or more need two approvals; `build-tx` returns a real unsigned XDR;
`submit` moves a request to "submitted" and the fake indexer settles it about 3 s later. Nothing indexes _real_ testnet
payments in mock mode, so a real wallet payment won't flip an invoice to Paid without the backend. The mock addresses are
unfunded — fund them with Friendbot to try a real wallet payment.

Business rules in the mocks exist only because they stand in for the server. Never copy them into the UI.

## Testing & CI

- **Vitest + React Testing Library** in every package (`pnpm test`). App tests render the real router and providers
  (`renderApp(path, { as: 'accountant' })`, `renderPay(path)`) against the MSW mock backend, so they exercise the same
  requests the browser makes. Each test gets a fresh mock database.
- Wallets are replaced with `createFakeWalletClient()`; the pay app's Horizon client is mocked with `vi.mock`.
- The dashboard test setup swaps in Node's `Uint8Array` because jsdom's breaks stellar-sdk's `instanceof` checks.
- **CI** (`.github/workflows/ci.yml`) runs `pnpm check:conflicts`, `lint`, `typecheck`, `test` and `build` on pushes to
  `main` and on PRs, and checks PR commit messages with commitlint. ESLint also rejects duplicate keys, class members,
  declarations and imports — the usual leftovers of a bad merge.
- **CodeQL** (`codeql.yml`) scans TypeScript and the workflows on PRs and weekly; **Dependabot** opens weekly grouped
  updates for pnpm packages and GitHub Actions.
- **Git hooks** (Husky, installed by `pnpm install`): `commit-msg` runs commitlint, `pre-commit` runs the conflict-marker
  check.
- Turborepo caches tasks; the `transit` task makes typecheck/lint/test re-run when a dependency package changes.
- **Playwright E2E** (`e2e/`, `pnpm e2e`): invoice-to-paid, request-to-settled and a viewer permissions smoke test, run in
  Chromium and an iPhone-sized WebKit. `playwright.config.ts` starts both apps with `VITE_ENABLE_MOCKS=true` and
  `VITE_E2E=true`, plus `e2e/state-relay.mjs`. First time: `pnpm --filter @finance-os/e2e exec playwright install chromium webkit`.
  - The e2e flag (dev only, never in production builds) swaps in `createFakeWalletClient()` — no key is ever loaded — and
    makes the two apps' MSW workers share one mock database through the relay, so a pay link made in the dashboard opens in
    the pay app. Specs run serially and reset the relay before each test.
  - The mock backend has a test-only `POST /__test__/index-payment` that simulates the indexer matching a payment.
  - Horizon is stubbed with Playwright routes. Specs use role/label locators. CI uploads the HTML report and traces on failure.

## Conventions

The full rules for contributors and AI assistants are in [`AGENTS.md`](AGENTS.md). The essentials:

1. Never request, store, or handle a secret key. Signing goes through `packages/wallet` only.
2. Never hand-edit `packages/api-client/src/schema.ts`.
3. No business logic in components — no matching, no approval threshold math. Display what the API returns.
4. Amounts are strings. Format and validate with `@finance-os/utils`; ESLint bans `parseFloat`.
5. Shared components live in `packages/ui`; apps import, never duplicate.
6. Every screen handles loading, empty, error and permission-denied (use `QueryView`).
7. The pay app is mobile-first; the dashboard works down to tablet width.
8. Run `pnpm lint && pnpm typecheck && pnpm test` before declaring a task done.

**Where new code goes:** a screen → `apps/dashboard/src/routes/` (+ a `*.test.tsx`); its building blocks →
`apps/dashboard/src/features/<domain>/`; a reusable component → `packages/ui`; a new endpoint → the backend spec (or
`openapi.seed.json`), then `pnpm api:generate`, a hook in `packages/api-client/src/hooks/` and a mock handler.

### Display rules

- Show the asset code next to every amount (`5,000.00 USDC`).
- Truncate Stellar addresses (`GABC…WXYZ`) with copy and a "View on explorer" link for the current network.
- Dates in the user's local timezone; relative time on lists ("3 days overdue").
- Plain language for a non-crypto audience: "Payment received", not "Operation detected". Hide hashes behind explorer links.
- Calm, neutral look with one accent colour and clear status badges (`Draft`, `Sent`, `Partially paid`, `Paid`, `Overdue`,
  `Void`); dark mode via the `.dark` class (toggle in the user menu).

## Build order

| #   | Task                                                                                   | Done when                                        | Status                                          |
| --- | -------------------------------------------------------------------------------------- | ------------------------------------------------ | ----------------------------------------------- |
| 1   | Scaffold monorepo: pnpm, turbo, Vite apps, Tailwind preset, shadcn/ui in `packages/ui` | Both apps run with a shared Button               | ✅                                              |
| 2   | `packages/api-client` generation + MSW mocks                                           | Typed hooks return mock data                     | ✅                                              |
| 3   | App shell: auth pages, sidebar layout, org switcher, route guards                      | Login → dashboard with mocks                     | ✅                                              |
| 4   | `packages/wallet` (connect, network check, sign)                                       | Freighter signs a testnet tx                     | ✅ code & tests · ⏳ verify with real Freighter |
| 5   | Clients + invoices (list, editor, detail with payment reference)                       | Create & send invoice end-to-end                 | ✅                                              |
| 6   | Pay app (`/i/:token`) with wallet pay + QR + status polling                            | Testnet payment flips invoice to Paid            | ✅ UI · ⏳ needs backend indexer                |
| 7   | Vendors + payment requests + approval inbox                                            | Request → 2 approvals → approved                 | ✅                                              |
| 8   | Sign & submit outgoing payment                                                         | Settled status shown after indexer picks it up   | ✅ (mock indexer)                               |
| 9   | Transactions page + manual match drawer                                                | Unmatched payment can be linked to an invoice    | ✅                                              |
| 10  | Dashboard widgets + reports charts                                                     | Numbers match API                                | ✅                                              |
| 11  | Exports page                                                                           | CSV downloads                                    | ✅                                              |
| 12  | Settings: members, roles, treasury accounts, approval policies                         | Role changes reflect in UI                       | ✅                                              |
| 13  | Playwright E2E for invoice-to-paid and request-to-settled                              | Green in CI                                      | ✅                                              |
| 14  | Point the apps at the real backend (`VITE_ENABLE_MOCKS=false`)                         | Invoice-to-paid works on testnet                 | ⬜ needs backend routes                         |
| 15  | Trust Ladder in seed spec + hooks + MSW handlers                                       | Hooks return mock onboarding/badges/profile      | ⬜                                              |
| 16  | Onboarding checklist widget on `/`                                                     | Steps tick as mock data changes; dismissible     | ⬜                                              |
| 17  | `/trust` page + `/settings/trust-profile`                                              | Level, badges, progress, public toggle work      | ⬜                                              |
| 18  | Pay app: badge strip on `/i/:token` + `/t/:slug` profile                               | Private profile shows "not found"; E2E covers it | ⬜                                              |

### Prompt template

```
You are working in finance-os-app. Read README.md and AGENTS.md first.
Task: <task # and name>. Use components from packages/ui and hooks from packages/api-client.
Deliver: code + tests, all four UI states (loading/empty/error/denied). List assumptions at the end.
```

## Tech stack

| Concern      | Choice                                                                                    |
| ------------ | ----------------------------------------------------------------------------------------- |
| Build        | Vite 8 + React 19 + TypeScript 6 (strict)                                                 |
| Monorepo     | pnpm workspaces + Turborepo                                                               |
| Styling      | Tailwind CSS v4 + shadcn/ui (Radix)                                                       |
| Routing      | React Router                                                                              |
| Server state | TanStack Query                                                                            |
| Forms        | React Hook Form + Zod                                                                     |
| Tables       | TanStack Table v9                                                                         |
| Charts       | Recharts                                                                                  |
| API client   | `openapi-typescript` + `openapi-fetch`                                                    |
| API mocks    | MSW                                                                                       |
| Wallets      | `@creit.tech/stellar-wallets-kit` (Freighter, xBull, Lobstr, … — verify the current list) |
| Stellar      | `@stellar/stellar-sdk` (pay page payments, mock transaction building)                     |
| QR codes     | `qrcode.react` (SEP-7 payment URIs)                                                       |
| Money        | `big.js`                                                                                  |
| Tests        | Vitest + React Testing Library; Playwright for E2E                                        |

## Trust Ladder screens

> **Status: planned.** The backend computes everything; the web app only displays it (Conventions rule 3). The badge
> rules and thresholds are defined in the
> [backend README §17](https://github.com/Stellar-Finance-OS/finance-os-api#17-trust-ladder--onboarding--payment-reputation).

The Trust Ladder turns setup and real payment history into a visible progression:
**Level 1 Set up → Level 2 Active → Level 3 Trusted.**

| Where                     | Component (planned)                                | Shows                                                                                                                                                                                          |
| ------------------------- | -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dashboard `/`             | `features/onboarding/onboarding-checklist.tsx`     | "3 of 6 done" progress bar with the next step as a link (connect treasury, invite team, approval policy, first invoice, first payment, first month closed). Hidden once complete or dismissed. |
| Dashboard `/trust`        | `features/trust/trust-level.tsx`, `badge-card.tsx` | Current level, earned badges (level, earned date, expiry), progress to the next level in plain language ("2 more on-time invoices from other businesses")                                      |
| `/settings/trust-profile` | `routes/settings/trust-profile.tsx`                | Public profile toggle (off by default), slug, preview. Owners and admins only.                                                                                                                 |
| Pay `/i/:token`           | `apps/pay/src/components/trust-badges.tsx`         | A small strip of the business's public badges, so the client sees who they're paying                                                                                                           |
| Pay `/t/:slug`            | `apps/pay/src/routes/trust-profile.tsx`            | Public profile; each badge links to its on-chain attestation on the explorer                                                                                                                   |

**Data:** new hooks in `packages/api-client/src/hooks/trust.ts` — `useOnboarding`, `useBadges`, `useTrustProfile`,
`useUpdateTrustProfile`, `usePublicTrustProfile` — against the endpoints
`GET /onboarding`, `GET /badges`, `GET PATCH /trust-profile` and `GET /public/trust/{slug}`. Add them to
`openapi.seed.json` first, run `pnpm api:generate --seed`, then add MSW handlers with fixtures for an org at each level.

**Display rules:** badges are earned, never bought or self-claimed, so the UI never offers a "claim" button. Show what a
badge means in one plain sentence ("Paid 15 invoices from other businesses on time"), never raw amounts or counterparties.

## Contributing

This repo takes part in the **Stellar Wave** program on Drips: issues labelled `Stellar Wave` are open for contributors
during each Wave. Full guide: [`CONTRIBUTING.md`](./CONTRIBUTING.md).

### First 30 minutes

1. Read this README and [`AGENTS.md`](./AGENTS.md).
2. `pnpm install && pnpm dev` — everything runs on the mock API, so no backend or wallet is needed. Log in as
   `ada@acme.test` / `password`.
3. Run `pnpm lint && pnpm typecheck && pnpm test` and make sure they pass before changing anything.
4. Pick **one** issue from [`BACKLOG.md`](./BACKLOG.md) (or a `good first issue` on GitHub) and comment on it before starting.

### Branches, commits and PRs

- **Branch names:** `feat/<issue>-short-name`, `fix/<issue>-short-name`, `docs/…`, `test/…`, `chore/…`
- **Commits:** [Conventional Commits](https://www.conventionalcommits.org) — `feat(pay): add trust badge strip`
- **One issue per PR**, with tests covering loading, empty, error and denied states. Include before/after screenshots for UI
  changes, and fill in the PR template (`Closes #…`, summary, commands run).
- Maintainers merge only when CI is green.

## Repository standards

✅ in place · ⬜ to add.

| Item                                                                    | Status |
| ----------------------------------------------------------------------- | ------ |
| CI: lint, typecheck, test, build on pushes to `main` and PRs (`ci.yml`) | ✅     |
| Playwright E2E with HTML report on failure                              | ✅     |
| `LICENSE` (Apache-2.0) and `"license"` field in `package.json`          | ✅     |
| `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`                  | ✅     |
| Issue templates (bug, feature) and PR template with screenshot section  | ✅     |
| `CODEOWNERS` for `.github/`, `packages/wallet`, `packages/api-client`   | ✅     |
| Merge guards: reject conflict markers and duplicate declarations        | ✅     |
| CodeQL and Dependabot                                                   | ✅     |
| Husky + commitlint (Conventional Commits)                               | ✅     |
| `BACKLOG.md` (open) / `ISSUES.md` (done) split                          | ✅     |
| Figma / design link in this README                                      | ⬜     |

## License

Apache-2.0 — see [`LICENSE`](./LICENSE).
