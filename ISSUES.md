# Done

Completed work for finance-os-app, newest first within each section. Open work is in [`BACKLOG.md`](./BACKLOG.md).

## Build order 1–13

All run end to end against the mock API. See the README's [Build order](./README.md#build-order) for the full plan.

| #   | Task                                                                                   | Done when                                      | Notes                                       |
| --- | -------------------------------------------------------------------------------------- | ---------------------------------------------- | ------------------------------------------- |
| 13  | Playwright E2E for invoice-to-paid and request-to-settled                              | Green in CI                                    | #2 / PR #12                                 |
| 12  | Settings: members, roles, treasury accounts, approval policies                         | Role changes reflect in UI                     |                                             |
| 11  | Exports page                                                                           | CSV downloads                                  |                                             |
| 10  | Dashboard widgets + reports charts                                                     | Numbers match API                              |                                             |
| 9   | Transactions page + manual match drawer                                                | Unmatched payment can be linked to an invoice  |                                             |
| 8   | Sign & submit outgoing payment                                                         | Settled status shown after indexer picks it up | Mock indexer only                           |
| 7   | Vendors + payment requests + approval inbox                                            | Request → 2 approvals → approved               |                                             |
| 6   | Pay app (`/i/:token`) with wallet pay + QR + status polling                            | Testnet payment flips invoice to Paid          | UI done; real "Paid" needs backend indexer  |
| 5   | Clients + invoices (list, editor, detail with payment reference)                       | Create & send invoice end-to-end               |                                             |
| 4   | `packages/wallet` (connect, network check, sign)                                       | Freighter signs a testnet tx                   | Code and tests; real Freighter not verified |
| 3   | App shell: auth pages, sidebar layout, org switcher, route guards                      | Login → dashboard with mocks                   |                                             |
| 2   | `packages/api-client` generation + MSW mocks                                           | Typed hooks return mock data                   |                                             |
| 1   | Scaffold monorepo: pnpm, turbo, Vite apps, Tailwind preset, shadcn/ui in `packages/ui` | Both apps run with a shared Button             |                                             |

## Closed GitHub issues

| Issue                                                                       | Priority | Title                                                                  | Pull request                                                                                    | Merged     |
| --------------------------------------------------------------------------- | -------- | ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | ---------- |
| [#5](https://github.com/Stellar-Finance-OS/Stellar-Finance-OS-App/issues/5) | P1       | Server-side pagination, search and filtering for list screens          | [#14](https://github.com/Stellar-Finance-OS/Stellar-Finance-OS-App/pull/14) by @Dennis-Ritchie1 | 2026-11-10 |
| [#4](https://github.com/Stellar-Finance-OS/Stellar-Finance-OS-App/issues/4) | P1       | Prove wallet ownership before linking an org wallet                    | [#15](https://github.com/Stellar-Finance-OS/Stellar-Finance-OS-App/pull/15) by @JoesWalker      | 2026-11-10 |
| [#3](https://github.com/Stellar-Finance-OS/Stellar-Finance-OS-App/issues/3) | P0       | Route-level error boundaries and production error reporting            | [#13](https://github.com/Stellar-Finance-OS/Stellar-Finance-OS-App/pull/13) by @Favourejiro     | 2026-11-09 |
| [#2](https://github.com/Stellar-Finance-OS/Stellar-Finance-OS-App/issues/2) | P0       | Playwright end-to-end tests for invoice-to-paid and request-to-settled | [#12](https://github.com/Stellar-Finance-OS/Stellar-Finance-OS-App/pull/12) by @simeontech      | 2026-11-09 |
| [#1](https://github.com/Stellar-Finance-OS/Stellar-Finance-OS-App/issues/1) | P0       | Prevent duplicate invoice payments on the pay page                     | [#11](https://github.com/Stellar-Finance-OS/Stellar-Finance-OS-App/pull/11) by @Ejiksflex       | 2026-11-09 |
